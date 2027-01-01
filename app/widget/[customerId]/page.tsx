import { createServiceClient } from "@/lib/supabase";
import WidgetClient from "./WidgetClient";

const DEFAULT_COLOR = "#E8440A";
const DEMO_CUSTOMER = "0fb2136e-af25-4534-ba57-db34db4dc32a";

// Sidan byggs i förväg och uppdateras i bakgrunden högst en gång i minuten, så att
// bubblan visas direkt och aldrig väntar på databasen. Läs därför inte searchParams
// här: då byggs sidan om vid varje besök. Färgen i adressen läses i WidgetClient.
export const revalidate = 60;

export function generateStaticParams() {
  return [{ customerId: DEMO_CUSTOMER }];
}

async function getLook(customerId: string) {
  try {
    const { data } = await createServiceClient()
      .from("bot_settings")
      .select("brand_color, company_name")
      .eq("customer_id", customerId)
      .single();
    return data;
  } catch {
    // Utan databas visas bubblan ändå, med standardfärgen.
    return null;
  }
}

export default async function WidgetPage({ params }: { params: Promise<{ customerId: string }> }) {
  const { customerId } = await params;
  const look = await getLook(customerId);

  return (
    <WidgetClient
      customerId={customerId}
      initialColor={look?.brand_color || DEFAULT_COLOR}
      initialCompanyName={look?.company_name || ""}
    />
  );
}
