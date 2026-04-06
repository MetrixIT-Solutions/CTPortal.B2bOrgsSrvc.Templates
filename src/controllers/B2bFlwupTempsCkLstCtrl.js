/**
 * Copyright (C) SkillworksIT Solutions Pvt Ltd - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Skillworks IT <contact@skillworksit.com>, Aug 2024
 */


var fs = require('fs');
var multer = require('multer');

const bFlwTCkLstSrvc = require('../services/B2bFlwupTempsCkLstSrvc');
const betckCv = require('./apiVldns/B2bFlwupTempsCklLstCtrlVldn');
const tokens = require('../tokens');
const util = require('../lib/util');
const cs = require('../services/CommonSrvc');
const awsS3Bucket = require('../AwsS3Bucket');

const postB2bFlwupTempCkLstCreate = (req, res) => {
  const vds = betckCv.flwTmCreateVldn(req);
  if (vds.flag) {
    tokens.refreshToken(req.headers.ctpb2batoken, res, (tData) => {
      const tv = betckCv.tokenVldn(tData);
      if (tv.flag) {
        bFlwTCkLstSrvc.postB2bFlwupTempCkLstCreate(req.body, tData.tokenData, (resObj) => {
          const apiRes = {...resObj, userObj: tData?.data};
          util.sendApiRes(res, apiRes);
        });
      } else util.sendApiRes(res, tv.result);
    });
  } else util.sendApiRes(res, vds.result);
}

const postB2bFlwupTempCkLstData = (req, res) => {
  const vds = betckCv.flwTmCkLstVldn(req);
  if (vds.flag) {
    tokens.refreshToken(req.headers.ctpb2batoken, res, (tData) => {
      const tv = betckCv.tokenVldn(tData);
      if (tv.flag) {
        bFlwTCkLstSrvc.postB2bFlwupTempCkLstData(req.body, tData.tokenData, (resObj) => {
          const apiRes = {...resObj, userObj: tData?.data};
          util.sendApiRes(res, apiRes);
        });
      } else util.sendApiRes(res, tv.result);
    });
  } else util.sendApiRes(res, vds.result);
}

var storage = multer.diskStorage({
  destination: async (req, file, callback) => {
    var uplLoc = 'assets/temp-docs/' + req.params.recordid;
    if (!fs.existsSync(uplLoc)) {
      fs.mkdirSync(uplLoc);
    }
    callback(null, uplLoc);
  },
  filename: async (req, file, callback) => {
    const rfname = cs.getCurDtTmName();
    const newFileName = `${rfname}-${file.originalname}`; // Rename file
    callback(null, newFileName);
  },
});
var upload = multer({ storage }).array('files', 5);

const putB2bFlwupTempCkLstUpdate = (req, res) => {
  upload(req, res, (err) => {
    const vds = betckCv.flwTmCkLstUpdVldn(req);
    if (vds.flag) {
      tokens.refreshToken(req.headers.ctpb2batoken, res, (tData) => {
        const tv = betckCv.tokenVldn(tData);
        if (tv.flag) {
          bFlwTCkLstSrvc.putB2bFlwupTempCkLstUpdate(req, tData.tokenData, (resObj) => {
            const apiRes = {...resObj, userObj: tData?.data};
            util.sendApiRes(res, apiRes);
          });
        } else {
          util.sendApiRes(res, tv.result);
          req.files.forEach(element => cs.dltFolder([element]));
        }
      });
    } else {
      util.sendApiRes(res, vds.result);
      req.files.forEach(element => cs.dltFolder([element]));
    }
  });
}

// Function to upload all files in a directory

const putB2bFlwupAwsdownload = (req, res) => {
  const vds = betckCv.flwTmCkLstDownloadVldn(req);
  if (vds.flag) {
    tokens.refreshToken(req.headers.ctpb2batoken, res, (tData) => {
      const tv = betckCv.tokenVldn(tData);
      if (tv.flag) {
        awsS3Bucket.awsS3download(req.body.path, (resObj) => {
          util.sendApiRes(res, resObj);
        });
      } else util.sendApiRes(res, tv.result);
    });
  } else util.sendApiRes(res, vds.result);
}

const putB2bFlwupTempCkLstApprove = (req, res) => {
  const vds = betckCv.flwTmCkLstApproveVldn(req);
  if (vds.flag) {
    tokens.refreshToken(req.headers.ctpb2batoken, res, (tData) => {
      const tv = betckCv.tokenVldn(tData);
      if (tv.flag) {
        bFlwTCkLstSrvc.putB2bFlwupTempCkLstApprove(req, tData.tokenData, (resObj) => {
          util.sendApiRes(res, resObj);
        });
      } else util.sendApiRes(res, tv.result);
    });
  } else util.sendApiRes(res, vds.result);
}

const getSignedPdfUrl = (req, res) => {
  const vds = betckCv.signedPdfUrlVldn(req);
  if(vds.flag) {
    awsS3Bucket.awsS3SignedPdfUrl(req.body.filepaths, (resObj) => util.sendApiRes(res, resObj));
  } else util.sendApiRes(res, vds.result);
}

module.exports = {
  postB2bFlwupTempCkLstData, postB2bFlwupTempCkLstCreate, putB2bFlwupTempCkLstUpdate, putB2bFlwupAwsdownload,
  putB2bFlwupTempCkLstApprove, getSignedPdfUrl
}
