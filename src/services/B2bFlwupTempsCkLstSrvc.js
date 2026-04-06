/**
 * Copyright (C) SkillworksIT Solutions Pvt Ltd - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Skillworks IT <contact@skillworksit.com>, Aug 2024
 */

const config = require('config');

const ftcsImpl = require('./srvcimpls/B2bFlwupTempsCkLstSrvcImpl');
const bFlwTDaoimpl = require('../daos/daosimpls/B2bFlwupTempsDaosImpl');
const bFlwTCkDaoimpl = require('../daos/daosimpls/B2bFlwupTempsCkLstDaosImpl');
const bFlwTDao = require('../daos/B2bFlwupTempsDaos');
const bFlwTCkDao = require('../daos/B2bFlwupTempsCkLstDaos');
const cs = require('../services/CommonSrvc');
const awsS3bucket = require('../AwsS3Bucket');
const apicalls = require('../Apicalls');

const postB2bFlwupTempCkLstCreate = (reqBody, tData, callback) => {
  const qry = bFlwTDaoimpl.ftQry(reqBody.tempId, tData);
  bFlwTDao.getB2bFlwupTempView(qry, resObj => {
    if (resObj.status == '200') {
      const data = resObj.resData.result;
      const aptmObj = bFlwTCkDaoimpl.appTemplateData(reqBody, data, tData);
      bFlwTDao.createTempData(aptmObj, apRes => {
        if (apRes.status == '200') {
          const aptData = apRes.resData.result;
          const cmData = bFlwTCkDaoimpl.flwupTemplCkData(reqBody, data, tData);
          const temArrData = data.tempData?.map(temData => {
            const seTempData = bFlwTCkDaoimpl.seTempData(temData);
            return {...cmData, euapTemp: aptData._id, ...seTempData};
          });

          bFlwTCkDao.postB2bFlwupTempCkLstCreate(temArrData, callback);
        } else callback(apRes);
      });
    } else callback(resObj);
  });
}

const postB2bFlwupTempCkLstData = (reqBody, tData, callback) => {
  const qry = bFlwTCkDaoimpl.ftcklstQry(reqBody, tData);
  bFlwTCkDao.postB2bFlwupTempCkLstData(qry, callback);
}

const putB2bFlwupTempCkLstUpdate = (req, tData, callback) => {
  const reqBody = JSON.parse(req.body.tmData);
  if (reqBody?.tdfPaths || reqBody.tdfpDel || req.files) {
    ftcsImpl.deleteFilePaths(reqBody.tdfpDel);
    awsS3bucket.awsS3Upload(req.params.recordid, (uplRes) => {
      const newFiles = req.files?.length > 0 ? req.files.map(item => {
        const filePath = uplRes ? config.awsS3Bucket + config.awsS3Cklst + item.path?.split(config.lclPath)[1] : config.apiHost + item.path;
        return filePath;
      }) : [];
      const files = reqBody?.tdfPaths || [];
      files.push(...newFiles);
      if (uplRes) cs.dltFolder([{destination: 'assets/temp-docs/'+req.params.recordid}]);
      ftcsImpl.setUpdateftcklst(req, files, reqBody, tData, uplRes, callback);
    });
  } else ftcsImpl.setUpdateftcklst(req, [], reqBody, tData, false, callback);
}

const putB2bFlwupTempCkLstApprove = (req, tData, callback) => {
  const obj = bFlwTCkDaoimpl.tcklstapprove(req.params.recordid, tData);
  bFlwTCkDao.putB2bFlwupTempCkLstUpdate(obj.qry, obj.updObj, resObj => {
    if (resObj.status == '200') {
      const appObj = bFlwTCkDaoimpl.tAppcklstapprove(resObj.resData.result.euapTemp, tData);
      bFlwTCkDao.putB2bAppTempCkLstUpdate(appObj.qry, appObj.updObj, resObj1 => {
        if (resObj1.status == '200') {
          const data = resObj1.resData.result;
          const tempdata = {tempId: data.template, tempData: obj.updObj['$set'], lid: data.lid, tdaCount: data.tdaCount, upType: 'Approve', tdCount: data.tdCount, tData};
          if (data.lType == 'Leads') apicalls.postB2BUserTempApprove(req.headers.ctpb2batoken, tempdata, (err, resObj) => {});
          else if (data.lType == 'H1B Petitions') apicalls.postB2BH1PetnTempCount(tempdata, (err, resObj) => {});
          else if (data.lType == 'Offer Letters') apicalls.postB2BOfrLtrTempCount(data, (err, resObj) => {});
        }
      });
    }
    callback(resObj);
  });
}

module.exports = {
  postB2bFlwupTempCkLstCreate, postB2bFlwupTempCkLstData, putB2bFlwupTempCkLstUpdate, putB2bFlwupTempCkLstApprove
}

