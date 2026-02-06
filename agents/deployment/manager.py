import json
import uuid

import docker


class AgentDeploymentManager:
    """Manages deployment of agent containers via Docker."""

    def __init__(self):
        self.docker_client = docker.from_env()
        self.active_agents: dict[str, docker.models.containers.Container] = {}

    def deploy_agent(
        self, user_id: str, agent_type: str, config: dict
    ) -> str:
        agent_id = str(uuid.uuid4())

        container = self.docker_client.containers.run(
            image=f"predictai/{agent_type}:latest",
            detach=True,
            name=f"agent-{agent_id}",
            environment={
                "AGENT_ID": agent_id,
                "USER_ID": user_id,
                "CONFIG": json.dumps(config),
                "REDIS_URL": "redis://redis:6379",
                "DB_URL": "postgresql://postgres:postgres@db:5432/predictai_hub",
            },
            network="predictai-network",
            restart_policy={"Name": "on-failure", "MaximumRetryCount": 3},
        )

        self.active_agents[agent_id] = container
        return agent_id

    def stop_agent(self, agent_id: str) -> None:
        if agent_id in self.active_agents:
            container = self.active_agents[agent_id]
            container.stop()
            container.remove()
            del self.active_agents[agent_id]

    def get_agent_health(self, agent_id: str) -> dict:
        if agent_id not in self.active_agents:
            return {"status": "not_found"}

        container = self.active_agents[agent_id]
        container.reload()

        return {
            "status": container.status,
            "health": container.attrs.get("State", {})
            .get("Health", {})
            .get("Status", "unknown"),
            "started_at": container.attrs.get("State", {}).get("StartedAt"),
        }
