/**
 * Copyright (C) SkillworksIT Solutions Pvt Ltd - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Skillworks IT <contact@skillworksit.com>, Aug 2024
 */

const bFlwTCkCtrl = require('../controllers/B2bFlwupTempsCkLstCtrl');

module.exports.controller = (app) => {

  app.post('/ctpb2b/v1/flwup/temp/check/list/create', bFlwTCkCtrl.postB2bFlwupTempCkLstCreate);
  app.post('/ctpb2b/v1/flwup/temp/check/list/data', bFlwTCkCtrl.postB2bFlwupTempCkLstData);
  app.put('/ctpb2b/v1/flwup/temp/check/list/update/:recordid', bFlwTCkCtrl.putB2bFlwupTempCkLstUpdate);
  app.post('/ctpb2b/v1/files/download', bFlwTCkCtrl.putB2bFlwupAwsdownload);
  app.put('/ctpb2b/v1/flwup/temp/check/list/approve/:recordid', bFlwTCkCtrl.putB2bFlwupTempCkLstApprove);
  app.post('/ctpb2b/v1/flwup/temp/check/list/signed-pdf', bFlwTCkCtrl.getSignedPdfUrl);

}