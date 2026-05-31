output "vpc_id" {
  description = "ID of the VPC"
  value       = module.vpc.vpc_id
}

output "eks_cluster_name" {
  description = "Name of the EKS cluster"
  value       = module.eks.cluster_name
}

output "kubeconfig" {
  description = "Kubeconfig for accessing the EKS cluster"
  value       = module.eks.kubeconfig
  sensitive   = true
}

output "rds_endpoint" {
  description = "Endpoint of the RDS instance"
  value       = aws_db_instance.this.address
}

output "rds_port" {
  description = "Port of the RDS instance"
  value       = aws_db_instance.this.port
}

output "database_url" {
  description = "Connection string for the RDS PostgreSQL database"
  value       = "postgresql://${var.rds_username}:${var.rds_password}@${aws_db_instance.this.address}:${aws_db_instance.this.port}/${var.rds_database_name}"
  sensitive   = true
}