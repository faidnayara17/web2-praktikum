import { requireApiAdmin } from "@/lib/api-auth";
import { productSchema } from "@/lib/product-schema";
import { createProduct, getProducts } from "@/lib/product-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const products = await getProducts();
  return Response.json({ data: products });
}

export async function POST(request: Request) {
  const denied = await requireApiAdmin();
  if (denied) {
    return denied;
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      {
        error: {
          code: "INVALID_JSON",
          message: "Body permintaan harus berupa JSON yang valid.",
        },
      },
      { status: 400 },
    );
  }

  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: "Data produk tidak valid.",
          details: parsed.error.flatten().fieldErrors,
        },
      },
      { status: 422 },
    );
  }

  const product = await createProduct(parsed.data);
  return Response.json({ data: product }, { status: 201 });
}
