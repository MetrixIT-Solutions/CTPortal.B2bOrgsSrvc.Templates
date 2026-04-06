/**
 * Copyright (C) SkillworksIT Solutions Pvt Ltd - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Skillworks IT <contact@skillworksit.com>, Aug 2024
 */

var fs = require('fs');
var { S3Client, GetObjectCommand, ListObjectsV2Command, DeleteObjectCommand } = require('@aws-sdk/client-s3');
var { Upload } = require('@aws-sdk/lib-storage');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
var path = require('path');
// var dotenv = require('dotenv');
const config = require('config');
const os = require('os');

const logger = require('./lib/logger');
const SetRes = require('./SetRes');

// dotenv.config();

const s3Client = new S3Client({
  region: config.awsRegion,
  credentials: {
    accessKeyId: config.awsAccessKey,
    secretAccessKey: process.env[config.awsSecretKey],
  },
});

const awsS3Upload = async (id, callback) => {
  try {
    const directoryPath = path.join(__dirname, `../assets/temp-docs/${id}`); // Ensure assets folder exists
    if (!fs.existsSync(directoryPath)) {
      fs.mkdirSync(directoryPath);
    }
    await uploadDirectory(directoryPath, config.awsBucketName);
    callback(true);
  } catch (error) {
    logger.error('awsS3Upload error:' + error);
    callback(false);
  }
};

const awsS3download = async (filePath, callback) => {
  if (filePath.includes(config.awsS3Bucket)) {
    const bucketName = config.awsBucketName;
    try {
      const listParams = { Bucket: bucketName, Prefix: `checklist${filePath.split('checklist')[1]}` };
      const listCommand = new ListObjectsV2Command(listParams);
      const listedObjects = await s3Client.send(listCommand)

      if (!listedObjects.Contents || listedObjects.Contents?.length === 0) {
        logger.error('awsS3Dowload error, No files found in folder:' + filePath);
        return;
      }
      const downloadFolder = path.join(os.homedir(), "Downloads");

      if (!fs.existsSync(downloadFolder)) fs.mkdirSync(downloadFolder, { recursive: true });
      for (const object of listedObjects.Contents) {
        const fileKey = object.Key;
        const fileName = path.basename(fileKey);
        const localFilePath = path.join(downloadFolder, fileName);
        const getObjectParams = { Bucket: bucketName, Key: fileKey };
        const getObjectCommand = new GetObjectCommand(getObjectParams);
        const { Body } = await s3Client.send(getObjectCommand);
        const writeStream = fs.createWriteStream(localFilePath);
        Body.pipe(writeStream);
        await new Promise((resolve) => writeStream.on("finish", resolve));
      }
      callback(SetRes.successRes('Download completed!'));
    } catch (error) {
      callback(SetRes.unKnownErr('Download Failed!'));
      logger.error('awsS3download error:' + error);
    }
  } else downloadFrmAssts(filePath, callback);
};

const awsS3Delete = async (fileName) => {
  try {
    const params = {
      Bucket: config.awsBucketName,
      Key: fileName // e.g., "folder/file.jpg"
    };

    const command = new DeleteObjectCommand(params);
    await s3Client.send(command);
    // console.log(`✅ Successfully deleted: ${key}`);
  } catch (error) {
    logger.error('Delete file error:' + error);
  }
};

const awsS3SignedPdfUrl = async (files, callback) => {
  const urls = [];
  for(let file of files) {
    const command = new GetObjectCommand({
      Bucket: config.awsBucketName,
      Key: file, // 'bucket-folder to file path(.pdf)',
      ResponseContentType: 'application/pdf',
      ResponseContentDisposition: 'inline',
    });

    try {
      const url = await getSignedUrl(s3Client, command, { expiresIn: 1800 }); // 1800 = (1800/60) = 30 min
      urls.push(url);
    } catch (err) {
      logger.error('There was an Un-Known Error at AwsS3Bucket.js - awsS3SignedPdfUrl:' + err);
      callback(SetRes.unKnownErr({ urls: null, error: 'Could not generate signed URL' }));
      return;
    }
  }
  callback(SetRes.successRes({ urls, error: null }));
}

module.exports = {
  awsS3Upload, awsS3download, awsS3Delete, awsS3SignedPdfUrl
}

const uploadDirectory = async (directoryPath, bucketName) => {
  const files = fs.readdirSync(directoryPath);

  const uploadPromises = files.map(async (file) => {
    const fullPath = path.join(directoryPath, file);
    if (fs.lstatSync(fullPath).isDirectory()) {
      return uploadDirectory(fullPath, bucketName); // Recursively upload subdirectories
    } else {
      return uploadFile(fullPath, bucketName);
    }
  });

  return Promise.all(uploadPromises);
};

// Function to upload a single file
const uploadFile = async (filePath, bucketName) => {
  const fileStream = fs.createReadStream(filePath);
  const key = path.relative(path.join(__dirname, '../assets/temp-docs/'), filePath).replace(/\\/g, '/'); // Fix Windows path
  const uploadParams = {
    Bucket: bucketName,
    Key: `checklist/${key}`,
    Body: fileStream,
    // ContentType: 'application/pdf',
    // ContentDisposition: 'inline',
    // ACL: 'public-read', // Set permissions as needed
  };

  const upload = new Upload({
    client: s3Client,
    params: uploadParams,
  });

  return upload.done();
};

const downloadFrmAssts = (filePath, callback) => {
  const sourceFolder = path.join(__dirname, `../assets/${filePath.split('assets')[1]}`); // Folder inside your project
  const destinationFolder = path.join(os.homedir(), "Downloads");

  fs.readdir(sourceFolder, (err, files) => {
    if (err) {
      logger.error('Download file error:' + err);
      return;
    }

    files.forEach((file) => {
      const sourcePath = path.join(sourceFolder, file);
      const destinationPath = path.join(destinationFolder, file);

      fs.stat(sourcePath, (err, stats) => {
        if (err) {
          logger.error('Download file error:' + err);
          return;
        }

        if (stats.isFile()) {
          fs.copyFile(sourcePath, destinationPath, (err) => {
            if (err) logger.error('Download file error:' + err);
            else callback(SetRes.successRes('Download completed!'));
          });
        }
      });
    });
  });   
}
