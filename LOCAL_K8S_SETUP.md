# Local Kubernetes Setup for M1 Mac

Since you're on an M1 Mac (ARM64), you encountered an issue with minikube trying to run an AMD64 binary. Here are several options to get Kubernetes running locally:

## Option 1: Use Docker Desktop Kubernetes (Recommended for M1 Macs)

Docker Desktop on Apple Silicon includes a built-in Kubernetes option that works natively on ARM64.

### Steps:
1. **Open Docker Desktop** → Preferences → Kubernetes
2. **Check** "Enable Kubernetes"
3. **Wait** for it to finish installing (shows "Kubernetes is running")
4. **Verify** with: `kubectl version`

### Deploy Instagram:
```bash
# Apply our local Kubernetes configuration
kubectl apply -k k8s/local/

# Check status
kubectl -n instagram get pods
kubectl -n instagram get services

# Access the application:
# Since we configured NodePort on 30080:
open http://localhost:30080

# Alternative: If you prefer to use the hosts file method:
# Add to /etc/hosts: 127.0.0.1 instagram.local
# Then visit: http://instagram.local
```

### Note for Docker Desktop:
- The built-in Kubernetes doesn't include an ingress controller by default
- Our k8s/local/ingress.yaml expects an nginx-ingress controller
- To install ingress-nginx in Docker Desktop Kubernetes:
  ```bash
  kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/controller-v1.9.4/deploy/static/provider/cloud/deploy.yaml
  ```
- Then wait for the ingress controller pod to be ready before applying our ingress

## Option 2: Install ARM64 Minikube

If you prefer minikube, install the ARM64 version:

### Steps:
1. **Download ARM64 minikube**:
   ```bash
   curl -LO https://github.com/kubernetes/minikube/releases/download/v1.38.1/minikube-darwin-arm64
   sudo install minikube-darwin-arm64 /usr/local/bin/minikube
   ```

2. **Start minikube**:
   ```bash
   minikube start
   ```

3. **Enable ingress addon** (needed for our ingress configuration):
   ```bash
   minikube addons enable ingress
   ```

4. **Deploy Instagram**:
   ```bash
   kubectl apply -k k8s/local/
   # Access via: http://instagram.local (after adding to /etc/hosts)
   ```

## Option 3: Use kind (Kubernetes in Docker)

kind works well on M1 Macs and is lightweight:

### Steps:
1. **Install kind** (if not already installed):
   ```bash
   # Using Homebrew
   brew install kind
   
   # Or download directly
   curl -Lo ./kind https://kind.sigs.k8s.io/dl/v0.22.0/kind-darwin-arm64
   chmod +x ./kind
   sudo mv ./kind /usr/local/bin/kind
   ```

2. **Create a cluster**:
   ```bash
   kind create cluster
   ```

3. **Install ingress-nginx** (required for our setup):
   ```bash
   kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/controller-v1.9.4/deploy/static/provider/kind/deploy.yaml
   ```

4. **Deploy Instagram**:
   ```bash
   kubectl apply -k k8s/local/
   ```

5. **Access the application**:
   ```bash
   # Add to /etc/hosts: 127.0.0.1 instagram.local
   # Then visit: http://instagram.local
   ```

## Verification Steps

After deploying with any method, verify:

```bash
# Check that pods are running
kubectl -n instagram get pods

# Check service
kubectl -n instagram get services instagram

# Test the API directly (if using NodePort):
curl http://localhost:30080/health

# Test via ingress (if configured):
curl -H "Host: instagram.local" http://localhost/health
```

## Troubleshooting

### If you see "connection refused":
- Make sure the application pod is running: `kubectl -n instagram get pods`
- Check service configuration: `kubectl -n instagram get svc instagram`
- Verify the port mapping: `kubectl -n instagram get svc instagram -o yaml`

### If ingress isn't working:
- Verify ingress controller is installed and running
- Check ingress resource: `kubectl -n instagram get ingress`
- Describe ingress for events: `kubectl -n instagram describe ingress instagram`

### For Docker Desktop specifically:
- Kubernetes and ingress might take a minute to fully start
- Check Docker Desktop status for any error messages
- Try restarting Docker Desktop if things seem stuck

## Our Local Configuration Details

Our `k8s/local/` directory contains:
- `kustomization.yaml` - Points to base configuration and adds local patches
- `ingress.yaml` - Configured for `instagram.local` host with nginx-ingress annotation
- The base configuration (`k8s/base/`) provides:
  - Namespace with pod security standards
  - Deployment with proper resource limits and security context
  - Service configured as ClusterIP (patched to NodePort in local overlay)

The local overlay patches:
- Service type from ClusterIP to NodePort
- NodePort set to 30080 for easy local access