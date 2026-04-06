/**
 * Copyright (C) SkillworksIT Solutions Pvt Ltd - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Skillworks IT <contact@skillworksit.com>, Aug 2024
 */

var { v4: uuidv4 } = require('uuid');var { v4: uuidv4 } = require('uuid');
const flwupTemps = require('../../schemas/B2BFlwupTemps');
const cs = require('../../services/CommonSrvc');
const {cuType, utObj, tlObj} = require('../../consts/B2bFlwupTempsConsts.json');

const flwTList = (reqBody, tData) => {
  const searchStr = reqBody.searchStr || '';
  const teams = tData.ut == utObj.emp ? tData.ots.map(tm => tData.org+'_'+tData.ur+'_'+tm) : [];
  const utlObj = tData.ut == utObj.emp ? {list: {$in: [tData.org+'_'+tData.ur, ...teams, tData.org+'_'+tData.ur+'_'+tData.iss]}} : (tData.ut == 'Management' ? {org: tData.org} : {});

  const query = {
    delFlag: false,
    b2b: tData.b2b,
    // $and: [
      ...utlObj,
      $or: [
        { 'userRole': { $regex: searchStr, $options: 'i' } },
        { 'uName': { $regex: searchStr, $options: 'i' } },
        { 'tempName': { $regex: searchStr, $options: 'i' } },
        { 'tempCat': { $regex: searchStr, $options: 'i' } },
        { 'tStatus': { $regex: searchStr, $options: 'i' } },
      ]
    // ]
  }

  return query;
}

const flwupTemplData = (reqBody, tData) => {
  const cmFlwupData = setCmnFlwupTemData(reqBody, tData);
  const data = reqBody.tempCat.map(tc => {
    const bta = setFlwupTemplData(reqBody, tData, tc);
    return {...bta, ...cmFlwupData};
  });
  return data;
}

const ftQry = (_id, tData) => {
  return {_id, delFlag: false, b2b: tData.b2b};
}

const updateFlwTData = (reqBody, tData) => {
  const curUtc = cs.currUTCObj();
  return {
    tempName: reqBody.tempName,
    tempSeq: reqBody.tempSeq,
    tempNotes: reqBody.tempNotes || '',
    tStatus: reqBody.tStatus,
    tempData: reqBody.tempData,

    uuType: cuType,
    uUser: tData.iss,
    uuName: tData.fn + ' ' + tData.ln,
    uDate: curUtc.currUTCDtTm,
    uDtStr: curUtc.currUTCDtTmStr
  }
}

const ftAsgQry = (reqBody, tData) => {
  const uObj = tData.ut !== utObj.emp ? (reqBody?.org && reqBody?.userRole && reqBody?.user ? [reqBody.org+'_'+reqBody.userRole+'_'+reqBody?.user+'_'+reqBody.tempCat] : []) : [];
  const teams = tData.ut == utObj.emp ? (reqBody?.team ? [tData.org+'_'+tData.ur+'_'+reqBody?.team+'_'+reqBody.tempCat] : tData.ots.map(tm => tData.org+'_'+tData.ur+'_'+tm+'_'+reqBody.tempCat)) : (reqBody?.org && reqBody?.team && reqBody?.userRole ? [reqBody.org+'_'+reqBody.userRole+'_'+reqBody.team+'_'+reqBody.tempCat] : []);
  const utaObj = tData.ut == utObj.emp ? {apply: {$in: [tData.org+'_'+tData.ur+'_'+reqBody.tempCat, ...teams, tData.org+'_'+tData.ur+'_'+tData.iss+'_'+reqBody.tempCat]}} :
    (reqBody?.org && reqBody?.userRole ? {apply: {$in: [reqBody.org+'_'+reqBody.userRole+'_'+reqBody.tempCat, ...teams, ...uObj]}} : {apply: null});

  return {delFlag: false, b2b: tData.b2b, ...utaObj, tStatus: 'Active'};
}

module.exports = {
  flwTList, flwupTemplData, ftQry, updateFlwTData, ftAsgQry
}

const setFlwupTemplData = (reqBody, tData, tempCat) => {
  const org = reqBody.org || tData.org;
  let uIds = ''; reqBody.userRoles.forEach(uId => { uIds = uIds+'_'+uId });
  const botruct = tData.ut == utObj.emp ? tData.b2b+'_'+org+uIds+'_'+tData.iss+'_'+tempCat+'_'+reqBody.tempName :
    (reqBody?.team ? tData.b2b+'_'+org+uIds+'_'+reqBody.team+'_'+tempCat+'_'+reqBody.tempName : tData.b2b+'_'+org+uIds+'_'+tempCat+'_'+reqBody.tempName); // tData.ots.map(tm => tData.org+'_'+tData.ur+'_'+tm) : [];
  const list =  reqBody.userRoles.map(uId => tData.ut == utObj.emp ? org+'_'+uId+'_'+tData.iss : (reqBody?.team ? org+'_'+uId+'_'+reqBody.team : org+'_'+uId));
  const apply =  reqBody.userRoles.map(uId =>  tData.ut == utObj.emp ? org+'_'+uId+'_'+tData.iss+'_'+tempCat : (reqBody?.team ? org+'_'+uId+'_'+reqBody.team+'_'+tempCat : org+'_'+uId+'_'+tempCat));

  return {
    _id: uuidv4(),
    org, botruct, list, apply,
    tempCat: tempCat,
  };
}

const setCmnFlwupTemData = (reqBody, tData) => {
  const curUtc = cs.currUTCObj();
  const userObj = tData.ut == utObj.emp ? {
    user: tData.iss,
    uName: tData.fn + ' ' + tData.ln,
    uRefID: tData.uid,
    uPrimary: tData.mp,
  } : {};

  return {
    b2b: tData.b2b, b2bName: tData.bn, b2bCode: tData.bc,
     orgName: reqBody.orgName || tData.on, orgCode: reqBody.orgCode || tData.oc, orgs: reqBody.orgs || [tData.org],
    team: reqBody.team, tName: reqBody.tName, tCode: reqBody.tCode, pTeamIDs: reqBody.pTeamIDs,

    ...userObj,
    urIDs: reqBody.urIDs, userRoles: reqBody.userRoles, urData: reqBody.urData,

    tempLevel: tData.ut == utObj.emp ? tlObj.usr : (reqBody?.team ? tlObj.tm : tlObj.org),

    tempName: reqBody.tempName,
    tempSeq: reqBody.tempSeq,
    tempNotes: reqBody.tempNotes || '',
    tStatus: reqBody.tStatus,

    tempData: reqBody.tempData,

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