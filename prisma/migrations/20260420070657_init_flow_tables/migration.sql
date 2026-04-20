-- CreateTable
CREATE TABLE "flow_sessions" (
    "id" TEXT NOT NULL,
    "session_id" TEXT NOT NULL,
    "flow_id" TEXT NOT NULL,
    "current_node" TEXT NOT NULL,
    "completed_nodes" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "status" TEXT NOT NULL DEFAULT 'in-progress',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "completed_at" TIMESTAMP(3),

    CONSTRAINT "flow_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "flow_data" (
    "id" TEXT NOT NULL,
    "session_id" TEXT NOT NULL,
    "node_id" TEXT NOT NULL,
    "data" JSONB NOT NULL,
    "validation_status" TEXT NOT NULL DEFAULT 'pending',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "flow_data_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "uploaded_files" (
    "id" TEXT NOT NULL,
    "session_id" TEXT NOT NULL,
    "node_id" TEXT NOT NULL,
    "file_name" TEXT NOT NULL,
    "file_url" TEXT NOT NULL,
    "file_type" TEXT NOT NULL,
    "file_size" INTEGER NOT NULL,
    "uploaded_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "uploaded_files_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "flow_history" (
    "id" TEXT NOT NULL,
    "session_id" TEXT NOT NULL,
    "flow_id" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "data" JSONB NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "flow_history_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "flow_sessions_session_id_key" ON "flow_sessions"("session_id");

-- CreateIndex
CREATE INDEX "flow_data_session_id_idx" ON "flow_data"("session_id");

-- CreateIndex
CREATE INDEX "uploaded_files_session_id_idx" ON "uploaded_files"("session_id");

-- AddForeignKey
ALTER TABLE "flow_data" ADD CONSTRAINT "flow_data_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "flow_sessions"("session_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "uploaded_files" ADD CONSTRAINT "uploaded_files_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "flow_sessions"("session_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flow_history" ADD CONSTRAINT "flow_history_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "flow_sessions"("session_id") ON DELETE CASCADE ON UPDATE CASCADE;
