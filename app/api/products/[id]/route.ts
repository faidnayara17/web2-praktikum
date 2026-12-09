import { requireApiAdmin } from "@/lib/api-auth";
import { productSchema } from "@/lib/product-schema";
import {
  deleteProduct,
  getProductById,
  updateProduct,
} from "@/lib/product-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

function notFound() {
  return Response.json(
    {
      error: { code: "NOT_FOUND", message: "Produk tidak ditemukan." },
    },
    { status: 404 },
  );
}

function validationError(details: unknown) {
  return Response.json(
    {
      error: {
        code: "VALIDATION_ERROR",
        message: "Data produk tidak valid.",
        details,
      },
    },
    { status: 422 },
  );
}

export async function GET(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  const product = await getProductById(id);

  return product ? Response.json({ data: product }) : notFound();
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const denied = await requireApiAdmin();
  if (denied) {
    return denied;
  }

  const { id } = await params;
  const existing = await getProductById(id);

  if (!existing) {
    return notFound();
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

  const partial = productSchema.partial().safeParse(body);
  if (!partial.success) {
    return validationError(partial.error.flatten().fieldErrors);
  }

  const { id: _id, ...current } = existing;
  const merged = productSchema.safeParse({ ...current, ...partial.data });
  if (!merged.success) {
    return validationError(merged.error.flatten().fieldErrors);
  }

  const updated = await updateProduct(id, merged.data);
  return updated ? Response.json({ data: updated }) : notFound();
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const denied = await requireApiAdmin();
  if (denied) {
    return denied;
  }

  const { id } = await params;
  const deleted = await deleteProduct(id);

  return deleted ? new Response(null, { status: 204 }) : notFound();
}
