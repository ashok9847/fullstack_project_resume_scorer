const mongoose = require("mongoose");
const { Kafka } = require("kafkajs");
const path = require("path");
const fs = require("fs");

// Config
const MONGO_URI = "mongodb://localhost:27017/resume-analyser";
const KAFKA_BROKERS = ["localhost:9092"];
const TOPIC = "resume_uploaded";

async function runTest() {
  console.log("🚀 Starting End-to-End Pipeline Test...");
  
  // 1. Connect to MongoDB
  await mongoose.connect(MONGO_URI);
  console.log("✅ Connected to MongoDB");

  const ResumeSchema = new mongoose.Schema({
    status: String,
    fileName: String,
    fileUrl: String,
    userId: String,
    parsedText: String,
    skills: [mongoose.Schema.Types.ObjectId]
  }, { timestamps: true });
  const Resume = mongoose.models.Resume || mongoose.model("Resume", ResumeSchema);

  // 2. Create a fresh test resume
  const testResume = new Resume({
    userId: "test-user-123",
    fileName: "PIPELINE_TEST.pdf",
    fileUrl: "https://xtatfgkqywgxseahjxlc.supabase.co/storage/v1/object/sign/resumes/1776199713127-AI_PROJECT%20(3).pdf?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV82OTk3YmVmMy1mNDg5LTRkZWItOGU1OC05ODJjOTcwMjYyOTYiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJyZXN1bWVzLzE3NzYxOTk3MTMxMjctQUlfUFJPSkVDVCAoMykucGRmIiwiaWF0IjoxNzc2MTk5NzE0LCJleHAiOjE3NzYyMDMzMTR9.O2tZrM1s-fc8pz3Vf_s5enChPLG4RgelatwA9GZS3_E",
    status: "PENDING"
  });
  await testResume.save();
  const resumeId = testResume._id.toString();
  console.log(`✅ Created test resume with ID: ${resumeId}`);

  // 3. Connect to Kafka and publish event
  const kafka = new Kafka({ clientId: "test-producer", brokers: KAFKA_BROKERS });
  const producer = kafka.producer();
  await producer.connect();
  console.log("✅ Connected to Kafka");

  const event = {
    resumeId,
    userId: "test-user-123",
    fileUrl: testResume.fileUrl,
    jobId: "69dea75ab178faec72c60859" // PayPal AI Engineer ID found earlier
  };

  await producer.send({
    topic: TOPIC,
    messages: [{ value: JSON.stringify(event) }]
  });
  console.log("✅ Published resume_uploaded event");
  await producer.disconnect();

  // 4. Poll for status changes
  console.log("\n⌛ Monitoring Progress (Status Flow):");
  let lastStatus = "";
  let attempts = 0;
  const maxAttempts = 30; // 60 seconds

  while (attempts < maxAttempts) {
    const current = await Resume.findById(resumeId);
    if (!current) break;

    if (current.status !== lastStatus) {
      console.log(`➡️ [${new Date().toLocaleTimeString()}] Status: ${current.status}`);
      lastStatus = current.status;
    }

    if (current.status === "COMPLETED") {
      console.log("\n🎉 TEST PASSED! Pipeline reached COMPLETED status.");
      process.exit(0);
    }

    if (current.status === "FAILED") {
      console.log("\n❌ TEST FAILED! System marked analysis as FAILED.");
      process.exit(1);
    }

    await new Promise(r => setTimeout(r, 2000));
    attempts++;
  }

  console.log("\n⌛ Timeout reached. Pipeline is stuck.");
  process.exit(1);
}

runTest().catch(err => {
  console.error(err);
  process.exit(1);
});
