terraform {
  required_version = ">= 1.0.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "~> 2.0"
    }
    helm = {
      source  = "hashicorp/helm"
      version = "~> 2.0"
    }
  }
}

provider "aws" {
  region = var.aws_region
}

# VPC for EKS cluster
module "vpc" {
  source  = "terraform-aws-modules/vpc/aws"
  version = "~> 5.0"

  name = "${var.project_name}-vpc"
  cidr = var.vpc_cidr

  azs             = data.aws_availability_zones.available.names
  private_subnets = var.private_subnets
  public_subnets  = var.public_subnets

  enable_nat_gateway = true
  single_nat_gateway = true

  tags = var.tags
}

# EKS Cluster
module "eks" {
  source  = "terraform-aws-modules/eks/aws"
  version = "~> 19.0"

  cluster_name    = "${var.project_name}-eks"
  cluster_version = var.eks_cluster_version
  subnets         = module.vpc.private_subnets
  vpc_id          = module.vpc.vpc_id

  # Control plane configuration
  cluster_endpoint_private_access  = true
  cluster_endpoint_public_access   = true
  cluster_security_group_additional_rules {
    description = "Allow worker nodes to communicate with control plane"
    type        = "ingress"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    source_security_group_id = module.eks.worker_security_group_id
  }

  # Worker nodes
  node_groups = {
    workers = {
      desired_capacity = var.eks_worker_desired_capacity
      max_capacity     = var.eks_worker_max_capacity
      min_capacity     = var.eks_worker_min_capacity

      instance_type = var.eks_worker_instance_type

      # Attach the AmazonEKSWorkerNodePolicy, AmazonEKS_CNI_Policy, and AmazonEC2ContainerRegistryReadOnly
      # policies to the node IAM role.
      ami_type = var.eks_worker_ami_type

      # Additional security groups for the worker nodes
      additional_security_group_ids = [module.eks.worker_security_group_id]
    }
  }

  # Enable Kubernetes cluster access via kubectl
  kubeconfig_enabled = true

  tags = var.tags
}

# RDS PostgreSQL database
resource "aws_db_subnet_group" "this" {
  name       = "${var.project_name}-rds-subnet"
  subnet_ids = module.vpc.private_subnets

  tags = var.tags
}

resource "aws_security_group" "rds" {
  name        = "${var.project_name}-rds-sg"
  description = "Allow access to RDS instance"
  vpc_id      = module.vpc.vpc_id

  ingress {
    description = "PostgreSQL from EKS worker nodes"
    from_port   = 5432
    to_port     = 5432
    protocol    = "tcp"
    security_groups = [module.eks.worker_security_group_id]
  }

  egress {
    description = "Allow all outbound traffic"
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = var.tags
}

resource "aws_db_instance" "this" {
  identifier         = "${var.project_name}-postgres"
  engine             = "postgres"
  engine_version     = var.rds_postgres_version
  instance_class     = var.rds_instance_class
  allocated_storage  = var.rds_allocated_storage
  name               = var.rds_database_name
  username           = var.rds_username
  password           = var.rds_password
  skip_final_snapshot = true
  delete_automated_backups = false
  db_subnet_group_name = aws_db_subnet_group.this.name
  vpc_security_group_ids = [aws_security_group.rds.id]

  tags = var.tags
}

# Output the kubeconfig and database connection string
output "kubeconfig" {
  value     = module.eks.kubeconfig
  sensitive = true
}

output "database_url" {
  value     = "postgresql://${var.rds_username}:${var.rds_password}@${aws_db_instance.this.address}:${aws_db_instance.this.port}/${var.rds_database_name}"
  sensitive = true
}