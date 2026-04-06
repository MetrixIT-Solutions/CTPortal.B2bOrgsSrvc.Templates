/**
 * Copyright (C) SkillworksIT Solutions Pvt Ltd - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Skillworks IT <contact@skillworksit.com>, Aug 2024
 */

const SetRes = require('../SetRes');
const logger = require('../lib/logger');
const B2BEuLeadsCkLst = require('../schemas/B2BEuLeadsCkLst');
const B2BEuAppliedTemps = require('../schemas/B2BEuAppliedTemps');

const postB2bFlwupTempCkLstCreate = (createData, callback) => {
  B2BEuLeadsCkLst.insertMany(createData).then((resObj) => {
    if (resObj && resObj.length) {
      const sr = SetRes.successRes('Created check list data of ' + resObj.length);
      callback(sr);
    } else {
      const uf = SetRes.createFailed([]);
      callback(uf);
    }
  }).catch((error) => {
    logger.error('Un-known Error in daos/B2bFlwupTempsCkLstDaosImpl.js, at postB2bFlwupTempCkLstCreate:' + error);
    const err = SetRes.unKnownErr([]);
    callback(err);
  });
}

const postB2bFlwupTempCkLstData = (query, callback) => {
  B2BEuLeadsCkLst.find(query).sort({tdSeq: 1}).then((resObj) => {
    if (resObj && resObj.length) {
      const sr = SetRes.successRes(resObj);
      callback(sr);
    } else {
      const uf = SetRes.noData([]);
      callback(uf);
    }
  }).catch((error) => {
    logger.error('Un-known Error in daos/B2bFlwupTempsCkLstDaosImpl.js, at postB2bFlwupTempCkLstData:' + error);
    const err = SetRes.unKnownErr([]);
    callback(err);
  });
}

const putB2bFlwupTempCkLstUpdate = (query, updateObj, callback) => {
  B2BEuLeadsCkLst.findOneAndUpdate(query, updateObj, { new: true }).then((resObj) => {
    if (resObj && resObj._id) {
      const result = SetRes.successRes(resObj);
      callback(result);
    } else {
      const uf = SetRes.updateFailed({});
      callback(uf);
    }
  }).catch((error) => {
    logger.error('Un-known Error in daos/B2bFlwupTempsCkLstDaosImpl.js, at putB2bFlwupTempCkLstUpdate:' + error);
    const err = SetRes.unKnownErr({});
    callback(err);
  });
}

const putB2bAppTempCkLstUpdate = (query, updateObj, callback) => {
  B2BEuAppliedTemps.findOneAndUpdate(query, updateObj, { new: true }).then((resObj) => {
    if (resObj && resObj._id) {
      const result = SetRes.successRes(resObj);
      callback(result);
    } else {
      const uf = SetRes.updateFailed({});
      callback(uf);
    }
  }).catch((error) => {
    logger.error('Un-known Error in daos/B2bFlwupTempsCkLstDaosImpl.js, at putB2bAppTempCkLstUpdate:' + error);
    const err = SetRes.unKnownErr({});
    callback(err);
  });
}

module.exports = {
  postB2bFlwupTempCkLstCreate, postB2bFlwupTempCkLstData, putB2bFlwupTempCkLstUpdate, putB2bAppTempCkLstUpdate
}

