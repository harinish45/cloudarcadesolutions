export type TrackName = "Foundations" | "Infrastructure" | "Data & AI" | "DevOps";

export interface ArcadeLab {
  id: string;
  title: string;
  track: TrackName;
  difficulty: "Introductory" | "Intermediate" | "Advanced";
  services: string[];
  summary: string;
  commands: string[];
  color: string;
  orbitRadius: number;
  orbitSpeed: number;
  phase: number;
}

export interface TriviaQuestion {
  category: string;
  prompt: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export const ARCADE_LABS: ArcadeLab[] = [
  {
    id: "GSP049",
    title: "Cloud IAM: Qwik Start",
    track: "Foundations",
    difficulty: "Introductory",
    services: ["Cloud IAM", "Service Accounts", "Cloud Storage"],
    summary: "Examine project IAM bindings, grant least-privilege viewer/object roles, and validate role revocation.",
    commands: [
      "gcloud storage buckets create gs://$PROJECT_ID-iam-test --location=us-central1",
      "gcloud iam service-accounts create iam-demo-sa --display-name=\"IAM Demo SA\"",
      "gcloud projects add-iam-policy-binding $PROJECT_ID --member=\"serviceAccount:iam-demo-sa@$PROJECT_ID.iam.gserviceaccount.com\" --role=\"roles/storage.objectViewer\""
    ],
    color: "#4285f4",
    orbitRadius: 4.2,
    orbitSpeed: 0.34,
    phase: 0.2
  },
  {
    id: "GSP101",
    title: "Google Cloud Speech-to-Text API",
    track: "Data & AI",
    difficulty: "Introductory",
    services: ["Speech-to-Text API", "Cloud Storage", "API Keys"],
    summary: "Enable Speech-to-Text, build synchronous LINEAR16/FLAC recognition payloads, and inspect transcript confidence.",
    commands: [
      "gcloud services enable speech.googleapis.com",
      "curl -s -X POST -H \"Content-Type: application/json\" --data-binary @request.json \"https://speech.googleapis.com/v1/speech:recognize?key=$API_KEY\""
    ],
    color: "#ea4335",
    orbitRadius: 5.5,
    orbitSpeed: 0.28,
    phase: 1.1
  },
  {
    id: "GSP282",
    title: "A Tour of Firebase",
    track: "Foundations",
    difficulty: "Introductory",
    services: ["Firebase Hosting", "Cloud Firestore", "Security Rules"],
    summary: "Provision Native Firestore, configure security rules, and deploy a responsive single-page app to Firebase Hosting.",
    commands: [
      "firebase login --no-localhost",
      "gcloud firestore databases create --location=nam5 --type=firestore-native",
      "firebase deploy --only hosting,firestore:rules"
    ],
    color: "#fbbc05",
    orbitRadius: 4.4,
    orbitSpeed: 0.32,
    phase: 2.1
  },
  {
    id: "GSP313",
    title: "Set Up a Google Cloud Network",
    track: "Infrastructure",
    difficulty: "Intermediate",
    services: ["Custom VPC", "Multi-region Subnets", "Bastion Host"],
    summary: "Architect custom-mode VPCs with non-overlapping CIDR subnets, IAP firewall rules, and private VM hops.",
    commands: [
      "gcloud compute networks create managementnet --subnet-mode=custom",
      "gcloud compute networks subnets create managementsubnet-us --network=managementnet --region=us-central1 --range=10.130.0.0/20",
      "gcloud compute firewall-rules create allow-ssh-iap --network=managementnet --allow=tcp:22 --source-ranges=35.235.240.0/20"
    ],
    color: "#34a853",
    orbitRadius: 6.4,
    orbitSpeed: 0.24,
    phase: 2.9
  },
  {
    id: "GSP315",
    title: "Perform Foundational Infrastructure Tasks",
    track: "Foundations",
    difficulty: "Intermediate",
    services: ["Cloud Storage", "Pub/Sub", "Cloud Functions Gen 2"],
    summary: "Build an event-driven thumbnail pipeline triggered by GCS object finalize events via Eventarc and Pub/Sub.",
    commands: [
      "gcloud pubsub topics create memories-topic",
      "gcloud storage buckets create gs://$PROJECT_ID-memories --location=us-central1",
      "gcloud functions deploy memories-thumbnail-maker --gen2 --runtime=nodejs20 --trigger-bucket=$PROJECT_ID-memories"
    ],
    color: "#4285f4",
    orbitRadius: 4.8,
    orbitSpeed: 0.3,
    phase: 3.7
  },
  {
    id: "GSP318",
    title: "Deploy to Kubernetes in Google Cloud",
    track: "DevOps",
    difficulty: "Intermediate",
    services: ["GKE", "Artifact Registry", "Cloud Build"],
    summary: "Build container images, push to Artifact Registry, provision a GKE cluster, and execute zero-downtime rolling updates.",
    commands: [
      "gcloud artifacts repositories create valkyrie-repo --repository-format=docker --location=us-central1",
      "gcloud container clusters create valkyrie-dev --zone=us-central1-a --num-nodes=2 --machine-type=e2-medium",
      "kubectl set image deployment/valkyrie-app valkyrie-app=us-central1-docker.pkg.dev/$PROJECT_ID/valkyrie-repo/valkyrie-app:v2"
    ],
    color: "#38bdf8",
    orbitRadius: 7.3,
    orbitSpeed: 0.21,
    phase: 4.3
  },
  {
    id: "GSP319",
    title: "Build & Deploy ML on Vertex AI",
    track: "Data & AI",
    difficulty: "Advanced",
    services: ["Vertex AI", "Model Registry", "Online Endpoints"],
    summary: "Train Scikit-learn models serialized as model.joblib, upload to GCS, register in Vertex AI, and serve online predictions.",
    commands: [
      "gcloud storage cp model.joblib gs://$PROJECT_ID-vertex-models/v1/",
      "gcloud ai models upload --region=us-central1 --display-name=arcade-clf --container-image-uri=us-docker.pkg.dev/vertex-ai/prediction/sklearn-cpu.1-3:latest --artifact-uri=gs://$PROJECT_ID-vertex-models/v1/",
      "gcloud ai endpoints deploy-model $ENDPOINT_ID --region=us-central1 --model=$MODEL_ID --traffic-split=0=100"
    ],
    color: "#ea4335",
    orbitRadius: 5.8,
    orbitSpeed: 0.27,
    phase: 5.0
  },
  {
    id: "GSP330",
    title: "Implement Load Balancing on Compute Engine",
    track: "Infrastructure",
    difficulty: "Intermediate",
    services: ["Managed Instance Groups", "Health Checks", "Global HTTP LB"],
    summary: "Configure instance templates, autohealing MIGs, backend services, URL maps, and global HTTP forwarding rules.",
    commands: [
      "gcloud compute instance-templates create lb-backend-template --region=us-central1 --tags=allow-health-check",
      "gcloud compute instance-groups managed create lb-backend-group --template=lb-backend-template --size=2 --zone=us-central1-a",
      "gcloud compute forwarding-rules create http-lb-forwarding-rule --global --target-http-proxy=http-lb-proxy --ports=80"
    ],
    color: "#34a853",
    orbitRadius: 6.8,
    orbitSpeed: 0.22,
    phase: 5.7
  },
  {
    id: "GSP344",
    title: "Networking in Google Cloud",
    track: "Infrastructure",
    difficulty: "Intermediate",
    services: ["Cloud NAT", "Private Google Access", "VPC Peering"],
    summary: "Enable outbound updates for private VMs via Cloud NAT, Private Google Access, and non-transitive VPC peering.",
    commands: [
      "gcloud compute routers create nat-router --network=priv-vpc --region=us-central1",
      "gcloud compute routers nats create nat-config --router=nat-router --region=us-central1 --auto-allocate-nat-external-ips --nat-all-subnet-ip-ranges",
      "gcloud compute networks peerings create peer-priv-shared --network=priv-vpc --peer-network=shared-vpc"
    ],
    color: "#fbbc05",
    orbitRadius: 6.1,
    orbitSpeed: 0.25,
    phase: 0.65
  },
  {
    id: "GSP355",
    title: "Cloud SQL PostgreSQL Challenge Lab",
    track: "Infrastructure",
    difficulty: "Intermediate",
    services: ["Cloud SQL", "Database Migration Service", "IAM Auth & PITR"],
    summary: "Migrate PostgreSQL via DMS CDC, promote the Cloud SQL instance, configure passwordless IAM auth, and execute PITR clones.",
    commands: [
      "gcloud database-migration migration-jobs start pg-migration-job --region=us-central1",
      "gcloud database-migration migration-jobs promote pg-migration-job --region=us-central1",
      "gcloud sql instances clone target-pg restored-pg --point-in-time=\"2026-04-01T12:00:00Z\""
    ],
    color: "#4285f4",
    orbitRadius: 7.7,
    orbitSpeed: 0.19,
    phase: 1.75
  }
];

export const TRIVIA_BANK: TriviaQuestion[] = [
  {
    category: "Compute & Serverless",
    prompt: "Which compute option provides serverless container execution that scales to zero?",
    options: ["Compute Engine MIG", "Cloud Run", "GKE Standard", "Bare Metal Solution"],
    answerIndex: 1,
    explanation: "Cloud Run executes stateless containers directly on Google infrastructure and scales to zero when idle."
  },
  {
    category: "Identity & Security",
    prompt: "Which service allows SSH into private VMs without a public IP or VPN?",
    options: ["Cloud Armor", "Identity-Aware Proxy (IAP) TCP Forwarding", "Cloud DNS", "Cloud Load Balancing"],
    answerIndex: 1,
    explanation: "IAP TCP Forwarding proxies SSH (port 22) via Google's 35.235.240.0/20 range without exposing public IPs."
  },
  {
    category: "Networking & VPC",
    prompt: "What is the scope of a Google Cloud Virtual Private Cloud (VPC) network?",
    options: ["Zonal", "Regional", "Global", "Project-folder scoped"],
    answerIndex: 2,
    explanation: "Google Cloud VPC networks span all Google Cloud regions globally, with subnets scoped per region."
  },
  {
    category: "Data & AI",
    prompt: "What model artifact filename do Vertex AI pre-built Scikit-learn containers expect?",
    options: ["weights.pt", "model.joblib or model.pkl", "saved_model.h5", "checkpoint.bin"],
    answerIndex: 1,
    explanation: "Pre-built Scikit-learn prediction containers load model.joblib or model.pkl from the GCS artifact URI."
  },
  {
    category: "Networking & VPC",
    prompt: "Are VPC Network Peering routes transitive across three peered VPCs?",
    options: ["Yes, by default", "Only with Cloud Router", "No (Non-transitive)", "Only inside the same region"],
    answerIndex: 2,
    explanation: "VPC Peering only connects directly peered networks; transitive routing requires a hub/NCC or VPN/appliance."
  }
];

export function calculateArcadePoints(
  skillBadges: number,
  monthlyGames: number,
  triviaWeeks: number,
  certBonus: number
): { total: number; milestoneBonus: number; tier: string; reward: string } {
  const milestoneBonus = Math.min(5, Math.floor(skillBadges / 3));
  const badgeBase = skillBadges * 0.5;
  const total = Number((badgeBase + milestoneBonus + monthlyGames + triviaWeeks + certBonus).toFixed(1));

  if (total >= 75) {
    return { total, milestoneBonus, tier: "Tier 4 · Legend", reward: "Carry-On / Bomber Jacket / Exam Voucher" };
  }
  if (total >= 50) {
    return { total, milestoneBonus, tier: "Tier 3 · Advanced", reward: "Embroidered Hoodie / Backpack / Power Bank" };
  }
  if (total >= 25) {
    return { total, milestoneBonus, tier: "Tier 2 · Mid", reward: "Cloud Developer Tee / Mug / Desk Mat" };
  }
  return { total, milestoneBonus, tier: "Tier 1 · Base", reward: "Arcade Sticker Pack / Bottle / Notebook" };
}
