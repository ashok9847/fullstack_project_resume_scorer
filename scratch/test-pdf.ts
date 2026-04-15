import axios from "axios";
import pdfParse from "pdf-parse";

async function testPdfParse() {
  const fileUrl = "https://xtatfgkqywgxseahjxlc.supabase.co/storage/v1/object/sign/resumes/1776199713127-AI_PROJECT%20(3).pdf?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV82OTk3YmVmMy1mNDg5LTRkZWItOGU1OC05ODJjOTcwMjYyOTYiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJyZXN1bWVzLzE3NzYxOTk3MTMxMjctQUlfUFJPSkVDVCAoMykucGRmIiwiaWF0IjoxNzc2MTk5NzE0LCJleHAiOjE3NzYyMDMzMTR9.O2tZrM1s-fc8pz3Vf_s5enChPLG4RgelatwA9GZS3_E";
  
  console.log("Downloading PDF...");
  try {
    const response = await axios.get(fileUrl, { responseType: "arraybuffer" });
    const buffer = Buffer.from(response.data);
    
    console.log("Parsing PDF...");
    const data = await pdfParse(buffer);
    
    console.log("✅ PARSE SUCCESSFUL!");
    console.log("Text Preview:", data.text.slice(0, 200), "...");
    console.log("Total length:", data.text.length);
  } catch (err: any) {
    console.error("❌ FAILED:", err.message);
  }
}

testPdfParse();
