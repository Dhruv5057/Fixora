import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { requestSchema } from "@/lib/request";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);

    const result = requestSchema().safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid request data",
          errors: result.error.issues,
        },
        { status: 400 }
      );
    }

    const data = result.data;

    const requestId = crypto.randomUUID();

    const { error } = await supabase
      .from("requests")
      .insert({
        id: requestId,
        name: data.name,
        phone: data.phone,
        service_type: data.service,
        city_area: data.area,
        preferred_date: data.date,
        language: data.language,
        notes: data.notes || null,
      });

    if (error) {
      console.error("Database error:", {
  code: error.code,
  message: error.message,
  details: error.details,
  hint: error.hint,
});

      return NextResponse.json(
        {
          success: false,
          message: "Failed to save request",
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Request submitted successfully",
        requestId,
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Request processing failed");

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 }
    );
  }
}