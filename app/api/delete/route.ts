import { NextResponse } from "next/server";
import AWS from "aws-sdk";

AWS.config.update({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  region: process.env.AWS_REGION!,
});

const s3 = new AWS.S3();

export async function POST(req: Request) {
  try {
    const { url } = await req.json();

    // Extract the S3 key from the full URL
    const key = url.split(".amazonaws.com/")[1];

    if (!key) {
      return NextResponse.json({ error: "Invalid S3 URL" }, { status: 400 });
    }

    await s3
      .deleteObject({
        Bucket: process.env.AWS_BUCKET_NAME!,
        Key: key,
      })
      .promise();

    return NextResponse.json({ message: "Deleted successfully" });
  } catch (error: any) {
    console.error("DELETE ERROR:", error);
    return NextResponse.json(
      { error: "Failed to delete file", details: error.message },
      { status: 500 }
    );
  }
}
