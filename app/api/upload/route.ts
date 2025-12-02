import { NextResponse } from "next/server";
import AWS from "aws-sdk";

AWS.config.update({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  region: process.env.AWS_REGION!,
});

const s3 = new AWS.S3();

export async function POST(req: Request) {
  const form = await req.formData();
  const files = form.getAll("files") as File[];

  let urls: string[] = [];

  for (const file of files) {
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const upload = await s3
      .upload({
        Bucket: process.env.AWS_BUCKET_NAME!,
        Key: `uploads/${Date.now()}-${file.name}`,
        Body: buffer,
        ContentType: file.type,
      })
      .promise();

    urls.push(upload.Location);
  }

  return NextResponse.json({ urls });
}
