import { Request, Response } from "express";
import { User, Resume } from "@resume-analyser/db";
import { createClient } from "@supabase/supabase-js";

function getSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error("Supabase env is missing (NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY)");
  }
  return createClient(url, serviceKey);
}

export const me = async (req: any, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Not authenticated" });
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    
    const resumes = await Resume.find({ userId: user._id });
    
    res.json({
      ...user.toObject(),
      id: user._id,
      resumes: resumes.map((r) => ({ 
        ...r.toObject(), 
        id: r._id.toString(), 
        skills: [], 
        matchResults: [], 
        createdAt: (r.createdAt || new Date()).toISOString() 
      })),
      createdAt: (user.createdAt || new Date()).toISOString(),
    });
  } catch (error: any) {
    console.error("Auth Me Error:", error);
    res.status(500).json({ error: error.message });
  }
};

export const signUp = async (req: Request, res: Response) => {
  try {
    const { email, password, name } = req.body;
    console.log("Sign-up request for:", email);
    
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    
    if (error) {
      console.error("Supabase CreateUser Error:", error);
      return res.status(400).json({ error: error.message });
    }

    console.log("Supabase user created:", data.user?.id);

    const user = await User.findOneAndUpdate(
      { _id: data.user.id },
      { email, name, _id: data.user.id },
      { upsert: true, new: true }
    );

    console.log("Mongo user synced:", user._id);

    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    
    if (signInError || !signInData.session) {
      console.error("Post-signup sign-in error:", signInError);
      return res.status(400).json({ error: "Could not sign in after registration" });
    }

    res.json({
      token: signInData.session.access_token,
      user: {
        ...user.toObject(),
        id: user._id,
        resumes: [],
        createdAt: (user.createdAt || new Date()).toISOString(),
      },
    });
  } catch (error: any) {
    console.error("Sign-up Fatal Error:", error);
    res.status(500).json({ error: error.message });
  }
};

export const signIn = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    console.log("Sign-in request for:", email);

    const supabase = getSupabaseClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    
    if (error || !data.session) {
      console.error("Supabase Sign-in Error:", error);
      return res.status(401).json({ error: "Invalid credentials" });
    }

    console.log("Supabase session established:", data.user.id);

    const user = await User.findOneAndUpdate(
      { _id: data.user.id },
      { email, _id: data.user.id },
      { upsert: true, new: true }
    );

    res.json({
      token: data.session.access_token,
      user: {
        ...user.toObject(),
        id: user._id,
        resumes: [],
        createdAt: (user.createdAt || new Date()).toISOString(),
      },
    });
  } catch (error: any) {
    console.error("Sign-in Fatal Error:", error);
    res.status(500).json({ error: error.message });
  }
};
