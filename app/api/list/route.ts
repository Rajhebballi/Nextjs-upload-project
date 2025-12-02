import { NextResponse } from "next/server";
import AWS from "aws-sdk";

AWS.config.update({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  region: process.env.AWS_REGION!,
});

const s3 = new AWS.S3();

export async function GET() {
  const res = await s3
    .listObjectsV2({
      Bucket: process.env.AWS_BUCKET_NAME!,
      Prefix: "uploads/",
    })
    .promise();

  const urls =
    res.Contents?.map((obj) => {
      return `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${obj.Key}`;
    }) || [];

  return NextResponse.json({ urls });
}
