import { type NextRequest, NextResponse } from "next/server"

export const dynamic = "force-dynamic"

// ✅ Manuális naptár szinkronizálás endpoint
export async function POST(request: NextRequest) {
  try {
    console.log("🔄 Manual calendar sync requested")

    // Frissíti az availability cache-t
    const availabilityResponse = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/api/availability?action=all`,
      {
        method: "GET",
        headers: {
          "Cache-Control": "no-cache",
        },
      },
    )

    if (!availabilityResponse.ok) {
      throw new Error("Failed to refresh availability data")
    }

    const availabilityData = await availabilityResponse.json()

    console.log("✅ Calendar sync completed:", {
      "a-apartman": availabilityData.availability?.["a-apartman"]?.length || 0,
      "b-apartman": availabilityData.availability?.["b-apartman"]?.length || 0,
      "c-apartman": availabilityData.availability?.["c-apartman"]?.length || 0,
    })

    return NextResponse.json({
      success: true,
      message: "Calendar synchronized successfully",
      data: availabilityData.availability,
      timestamp: new Date().toISOString(),
    })
  } catch (error: any) {
    console.error("❌ Calendar sync error:", error.message)
    return NextResponse.json(
      {
        success: false,
        message: "Calendar sync failed",
        error: error.message,
      },
      { status: 500 },
    )
  }
}

// ✅ GET endpoint a szinkronizálás státuszának ellenőrzésére
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const action = searchParams.get("action")

    if (action === "status") {
      return NextResponse.json({
        success: true,
        message: "Calendar sync service is running",
        timestamp: new Date().toISOString(),
      })
    }

    return NextResponse.json({ success: false, message: "Invalid action parameter" }, { status: 400 })
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 })
  }
}
