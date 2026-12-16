BEGIN;
-- CreateTable
CREATE TABLE IF NOT EXISTS "poputi_records_v1" (
    "id" UUID NOT NULL,
    "owner" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "created" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "trip" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,

    CONSTRAINT "poputi_records_v1_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "poputi_users" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "emailVerified" BOOLEAN NOT NULL DEFAULT false,
    "image" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "poputi_users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "poputi_sessions" (
    "id" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "userId" TEXT NOT NULL REFERENCES "poputi_users"("id") ON DELETE CASCADE ON UPDATE CASCADE,

    CONSTRAINT "poputi_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "poputi_accounts" (
    "id" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "userId" TEXT NOT NULL REFERENCES "poputi_users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "accessToken" TEXT,
    "refreshToken" TEXT,
    "idToken" TEXT,
    "accessTokenExpiresAt" TIMESTAMP(3),
    "refreshTokenExpiresAt" TIMESTAMP(3),
    "scope" TEXT,
    "password" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "poputi_accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "poputi_verifications" (
    "id" TEXT NOT NULL,
    "identifier" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "poputi_verifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "poputi_rate_limits" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "count" INTEGER NOT NULL,
    "lastRequest" BIGINT NOT NULL,

    CONSTRAINT "poputi_rate_limits_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "poputi_records_v1_owner_kind_created_idx" ON "poputi_records_v1"("owner", "kind", "created");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "poputi_users_email_key" ON "poputi_users"("email");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "poputi_sessions_token_key" ON "poputi_sessions"("token");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "poputi_sessions_userId_idx" ON "poputi_sessions"("userId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "poputi_accounts_userId_idx" ON "poputi_accounts"("userId");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "poputi_accounts_providerId_accountId_key" ON "poputi_accounts"("providerId", "accountId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "poputi_verifications_identifier_idx" ON "poputi_verifications"("identifier");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "poputi_rate_limits_key_key" ON "poputi_rate_limits"("key");

COMMIT;
