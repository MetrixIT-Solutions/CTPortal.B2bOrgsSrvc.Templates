/**
 * Copyright (C) SkillworksIT Solutions Pvt Ltd - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Skillworks IT <contact@skillworksit.com>, Aug 2024
 */

var { v4: uuidv4 } = require('uuid');
const cs = require('../../services/CommonSrvc');
const {cuType} = require('../../consts/B2bFlwupTempsConsts.json');
const B2BEuAppliedTemps = require('../../schemas/B2BEuAppliedTemps');

const appTemplateData = (reqBody, data, tData) => {
  const temData = setFlwupTemplCkData(reqBody, data, tData);
  const atmObj = {...temData, _id: uuidv4(), tdCount: reqBody.tdCount};
  return new B2BEuAppliedTemps(atmObj);
}

const flwupTemplCkData = (reqBody, data, tData) => {
  return setFlwupTemplCkData(reqBody, data, tData);
}

const seTempData = (data) => {
  return {
    _id: uuidv4(),
    tdId: data._id,
    tdSeq: data.seq,
    tdDataType: data.dataType,
    tdData: data.data,
    tdDataObj: data.dataObj,
    tdLevel: data.level,
    tdDisplay: data.display,
    tdMandatory: data.mandatory,
    tdLimit: data.limit,
    tdNotes: data.notes,
  };
}

const ftcklstQry = (reqBody, tData) => {
  return {delFlag: false, lid: reqBody.lid, tempCat: reqBody.tempCat, b2b: tData.b2b};
}

const updftcklstData = (_id, tdfPaths, reqBody, tData) => {
  const curUtc = cs.currUTCObj();
  const fileObj = tdfPaths.length ? {tdfPaths} : {};
  const tdtgObj = reqBody.tdtgData ? {tdtgData: reqBody.tdtgData} : {};
  const qry = {_id, delFlag: false, lid: reqBody.lid, tempCat: reqBody.tempCat, b2b: tData.b2b};

  const updObj = {
    tdgData: reqBody.givData || '',
    ...tdtgObj,
    tdFlag: true,
    tdStatus: true,
    ...fileObj,

    uuType: cuType,
    uUser: tData.iss,
    uuName: tData.fn + ' ' + tData.ln,
    uDate: curUtc.currUTCDtTm,
    uDtStr: curUtc.currUTCDtTmStr
  };
  return {qry, updObj};
}

const updAppTemData = (reqBody, data, tData) => {
  const curUtc = cs.currUTCObj();
  const qry = {_id: data.euapTemp, template: data.template, delFlag: false, lid: reqBody.lid, b2b: tData.b2b};

  const temStsObj = reqBody.tempcStatus ? {tempcStatus: reqBody.tempcStatus, tempcSeq: reqBody.tempcStatus == 'Started' ? '2' : '3'} : {tempoStatus: reqBody.tempoStatus};
  const tpCObj = reqBody?.tempcStatus ? {tdpCount: reqBody.tdpCount, tdcCount: reqBody.tdpCount, tdaCount: reqBody.tdpCount} : {tdpCount: reqBody.tdpCount, tdoCount: reqBody.tdpCount, tdaCount: reqBody.tdpCount};

  const updObj = {
    $inc: {
      ...tpCObj,
    }, $set: {
      ...temStsObj,

      uuType: cuType,
      uUser: tData.iss,
      uuName: tData.fn + ' ' + tData.ln,
      uDate: curUtc.currUTCDtTm,
      uDtStr: curUtc.currUTCDtTmStr
    }
  };
  return {qry, updObj};
}

const tcklstapprove = (_id, tData) => {
  const curUtc = cs.currUTCObj();
  const qry = {_id, delFlag: false, b2b: tData.b2b};

  const updObj = {
    $set: {
      tdStatus: true,

      uuType: cuType,
      uUser: tData.iss,
      uuName: tData.fn + ' ' + tData.ln,
      uDate: curUtc.currUTCDtTm,
      uDtStr: curUtc.currUTCDtTmStr
    }
  };
  return {qry, updObj};
}
const tAppcklstapprove = (_id, tData) => {
  const curUtc = cs.currUTCObj();
  const qry = {_id, delFlag: false, b2b: tData.b2b};

  const updObj = {
    $inc: {tdaCount: 1},
    $set: {
      uuType: cuType,
      uUser: tData.iss,
      uuName: tData.fn + ' ' + tData.ln,
      uDate: curUtc.currUTCDtTm,
      uDtStr: curUtc.currUTCDtTmStr
    }
  };
  return {qry, updObj};
}
module.exports = {
  appTemplateData, flwupTemplCkData, seTempData, ftcklstQry, updftcklstData, updAppTemData, tcklstapprove, tAppcklstapprove
}

const setFlwupTemplCkData = (reqBody, data, tData) => {
  const curUtc = cs.currUTCObj();

  return {
    lid: reqBody.lid, leadId: reqBody.leadId, lType: reqBody.lType,
    b2b: tData.b2b, b2bName: tData.bn, b2bCode: tData.bc,
    org: data.org, orgName: data.orgName, orgCode: data.orgCode,
    team: reqBody.team, tName: reqBody.tName, tCode: reqBody.tCode,
    report: reqBody.report, rprtName: reqBody.rprtName, rprtPrimary: reqBody.rprtPrimary, pReports: reqBody.pReports,
    euUser: reqBody.euUser, euName: reqBody.euName, euMobCcNum: reqBody.euMobCcNum, euEmID: reqBody.euEmID, euUID: reqBody.euUID, euPrimary: reqBody.euPrimary,

    template: data._id,
    tempLevel: data.tempLevel,
    tempCat: data.tempCat,
    tempName: data.tempName,
    tempNotes: data.tempNotes || '',
    tempUrIDs: data.urIDs,
    tempUserRoles: data.userRoles,
    tempUrData: data.urData,

    cuType,
    cUser: tData.iss,
    cuName: tData.fn + ' ' + tData.ln,
    cDate: curUtc.currUTCDtTm,
    cDtStr: curUtc.currUTCDtTmStr,
    uuType: cuType,
    uUser: tData.iss,
    uuName: tData.fn + ' ' + tData.ln,
    uDate: curUtc.currUTCDtTm,
    uDtStr: curUtc.currUTCDtTmStr
  };
}