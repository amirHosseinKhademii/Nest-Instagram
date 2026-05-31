# Stage 1: Build
FROM node:20-alpine AS build

# Enable corepack and use pnpm
RUN corepack enable && corepack prepare pnpm@9.14.2 --activate

# Set working directory
WORKDIR /workspace

# Copy lock files and package manager configuration
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./

# Install dependencies
RUN pnpm install --frozen-lockfile

# Copy the source code
COPY tsconfig.json tsconfig.build.json ./
COPY src ./src
COPY prisma ./prisma

# Generate Prisma client
RUN pnpm prisma generate

# Build the NestJS application
RUN pnpm run build

# Stage 2: Production
FROM node:20-alpine AS production

# Set working directory
WORKDIR /app

# Copy the built application from the build stage
COPY --from=build /workspace/dist ./dist
COPY --from=build /workspace/node_modules ./node_modules
COPY --from=build /workspace/package.json ./package.json
COPY --from=build /workspace/pnpm-workspace.yaml ./pnpm-workspace.yaml
COPY --from=build /workspace/pnpm-lock.yaml ./pnpm-lock.yaml

# Expose the port the app runs on
EXPOSE 3000

# Start the application
CMD ["node", "dist/main"]