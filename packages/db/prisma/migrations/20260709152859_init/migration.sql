-- CreateEnum
CREATE TYPE "EstadoPedido" AS ENUM ('CREADO', 'ASIGNADO', 'EN_CAMINO', 'ENTREGADO', 'CANCELADO');

-- CreateTable
CREATE TABLE "pedidos" (
    "id" UUID NOT NULL,
    "cliente_id" TEXT NOT NULL,
    "repartidor_id" TEXT,
    "estado" "EstadoPedido" NOT NULL DEFAULT 'CREADO',
    "monto_total" DECIMAL(10,2) NOT NULL,
    "direccion_entrega" TEXT NOT NULL,
    "latitud_destino" DOUBLE PRECISION NOT NULL,
    "longitud_destino" DOUBLE PRECISION NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pedidos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "solicitudes_idempotentes" (
    "clave_idempotencia" TEXT NOT NULL,
    "response_body" JSONB NOT NULL,
    "status_code" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "solicitudes_idempotentes_pkey" PRIMARY KEY ("clave_idempotencia")
);
