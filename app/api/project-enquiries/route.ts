
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export async function POST(request: Request) {
  try {
    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json(
        { error: "Project submission service is not configured." },
        { status: 503 }
      );
    }

    const body = await request.json();

    const full_name = String(body.full_name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const whatsapp = String(body.whatsapp || "").trim();
    const project_type = String(body.project_type || "").trim();
    const delivery_date = String(body.delivery_date || "").trim();
    const budget = String(body.budget || "").trim();
    const project_details = String(body.project_details || "").trim();

    // Honeypot: silently reject automated form submissions.
    if (body.website) {
      return NextResponse.json({ success: true });
    }

    if (
      !full_name ||
      !email ||
      !project_type ||
      !delivery_date ||
      !project_details
    ) {
      return NextResponse.json(
        { error: "Please complete all required fields." },
        { status: 400 }
      );
    }

    if (
      full_name.length > 100 ||
      email.length > 254 ||
      whatsapp.length > 30 ||
      project_type.length > 100 ||
      project_details.length > 5000 ||
      budget.length > 100
    ) {
      return NextResponse.json(
        { error: "One or more fields are too long." },
        { status: 400 }
      );
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      return NextResponse.json(
        { error: "Enter a valid email address." },
        { status: 400 }
      );
    }

    const requestedDate = new Date(`${delivery_date}T00:00:00Z`);

    if (
      Number.isNaN(requestedDate.getTime()) ||
      requestedDate.toISOString().slice(0, 10) !== delivery_date ||
      delivery_date < new Date().toISOString().slice(0, 10)
    ) {
      return NextResponse.json(
        { error: "Choose a valid delivery date that is not in the past." },
        { status: 400 }
      );
    }

    const supabase = createClient(supabaseUrl, serviceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    const { error } = await supabase
      .from("project_enquiries")
      .insert({
        full_name,
        email,
        whatsapp: whatsapp || null,
        project_type,
        delivery_date,
        budget: budget || null,
        project_details,
      });

    if (error) {
      console.error("Project enquiry insert failed:", error.message);
      return NextResponse.json(
        { error: "We could not submit your project. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { success: true, message: "Your project request has been received." },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Invalid request. Please try again." },
      { status: 400 }
    );
  }
}
