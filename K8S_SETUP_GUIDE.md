# Kubernetes Setup Guide for Instagram Clone

This guide explains how to deploy the Instagram Clone application to both local Kubernetes (for development) and AWS EKS (for production) using the infrastructure we've set up.

## Overview
We've created a Kubernetes deployment structure with:
- **Base manifests** (`k8s/base/`) - Production-ready configuration
- **Local overlay** (`k8s/local/`) - Development configuration with NodePort service
- **AWS EKS overlay** (`infra/aws/eks-overlay/`) - Production configuration with AWS ALB Ingress

## Prerequisites

### For Local Development:
- Docker Desktop (includes Kubernetes) OR minikube OR kind
- kubectl
- kustomize

### For AWS EKS:
- AWS CLI configured with appropriate permissions
- eksctl
- kubectl
- kustomize
- terraform
- AWS account with permissions to create EKS, VPC, RDS, etc.

## Local Kubernetes Setup

### Option 1: Using Docker Desktop Kubernetes
1. Enable Kubernetes in Docker Desktop settings
2. Wait for Kubernetes to be active

### Option 2: Using minikube
```bash
minikube start
```

### Option 3: Using kind
```bash
kind create cluster
```

### Deploy to Local Kubernetes
```bash
# Apply the namespace and deployment
kubectl apply -k k8s/local/

# Verify deployment
kubectl -n instagram get pods
kubectl -n instagram get services

# Access the application
# Since we're using NodePort on port 30080:
open http://localhost:30080

# Or if you prefer to use the ingress with hosts file modification:
# Add to /etc/hosts: 127.0.0.1 instagram.local
# Then open: http://instagram.local
```

## AWS EKS Setup

### Step 1: Provision AWS Infrastructure with Terraform
```bash
cd infra/aws

# Initialize Terraform
terraform init

# Create a terraform.tfvars file from the example
cp terraform.tfvars.example terraform.tfvars
# Edit terraform.tfvars to set your rds_password and any other desired values

# Review the plan
terraform plan

# Apply the infrastructure
terraform apply

# After apply completes, note the outputs:
# - kubeconfig (sensitive)
# - database_url (sensitive)
```

### Step 2: Configure kubectl for EKS
```bash
# Export the kubeconfig from Terraform output
# You can get this from the terraform output or use:
aws eks update-kubeconfig --name <cluster-name> --region <region>

# Or if you saved the kubeconfig from terraform output:
export KUBECONFIG=$(pwd)/kubeconfig
```

### Step 3: Deploy the Application
```bash
# Go back to the project root
cd ../../..

# Apply the EKS overlay (which includes the base resources)
kubectl apply -k infra/aws/eks-overlay/

# Verify deployment
kubectl -n instagram get pods
kubectl -n instagram get services
kubectl -n ingress-nginx get services  # To see the ingress-nginx load balancer

# Get the AWS ELB hostname (takes a couple minutes to provision)
kubectl -n ingress-nginx get svc ingress-nginx-controller \
  -o jsonpath='{.status.loadBalancer.ingress[0].hostname}'

# Use that hostname to access your application in a browser
```

### Step 4: Configure Database Connection
After the EKS deployment, you need to create the Kubernetes secret with your database connection:

```bash
# Get the database URL from Terraform outputs
# Format: postgresql://username:password@address:port/database

# Create the secret (you can also do this through the CD pipeline)
kubectl -n instagram create secret generic instagram-secrets \
  --from-literal=DATABASE_URL="postgresql://username:password@address:port/database" \
  --from-literal=JWT_SECRET="your-super-secret-key-change-this-in-production"
```

## Development Workflow

### Making Changes
1. Make your code changes
2. Build and test locally: `pnpm run build` and `pnpm run start:dev`
3. Run tests: `pnpm run test`

### Deploying Changes
#### Local Development:
```bash
# Rebuild and redeploy
kubectl rollout restart deployment/instagram -n instagram
```

#### AWS EKS (using GitHub Actions):
1. Push changes to main branch
2. CI workflow runs (lint, format, test, build)
3. If CI passes, CD workflow triggers:
   - Builds and pushes Docker image
   - Updates Kubernetes manifest with new image tag
   - Deploys to EKS cluster
   - Runs smoke tests

## Cleaning Up

### Local Kubernetes
```bash
kubectl delete -k k8s/local/
# Or if using kind/minikube and want to delete the whole cluster:
# kind delete cluster
# minikube delete
```

### AWS EKS
```bash
# Destroy the Kubernetes resources first
kubectl delete -k infra/aws/eks-overlay/

# Then destroy the Terraform infrastructure
cd infra/aws
terraform destroy
```