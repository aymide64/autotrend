import { NextResponse } from "next/server";
import { discoverSapCapabilities } from "@/src/lib/sap/discovery";

export async function GET() {
  const discovery = await discoverSapCapabilities();
  return NextResponse.json(discovery);
}
