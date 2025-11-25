import Dockerode from "dockerode";

// Initialize Docker client
const docker = new Dockerode();

export interface ContainerConfig {
  image: string;
  name: string;
  ports?: { [key: string]: any };
  environment?: string[];
  exposedPorts?: { [key: string]: {} };
  hostConfig?: {
    PortBindings?: { [key: string]: any };
    PublishAllPorts?: boolean;
  };
}

/**
 * Pull a Docker image if not already available
 */
export async function pullImage(imageName: string): Promise<void> {
  return new Promise((resolve, reject) => {
    docker.pull(imageName, (err: Error, stream: NodeJS.ReadableStream) => {
      if (err) {
        reject(err);
        return;
      }

      docker.modem.followProgress(
        stream,
        (err: Error, output: any) => {
          if (err) {
            reject(err);
          } else {
            resolve();
          }
        },
        (event: any) => {
          // Progress callback (optional)
          console.log("Pull progress:", event);
        }
      );
    });
  });
}

/**
 * Create a new Docker container
 */
export async function createContainer(config: ContainerConfig): Promise<string> {
  try {
    // Check if image exists locally, pull if not
    try {
      await docker.getImage(config.image).inspect();
    } catch {
      console.log(`Image ${config.image} not found locally, pulling...`);
      await pullImage(config.image);
    }

    const container = await docker.createContainer({
      Image: config.image,
      name: config.name,
      Env: config.environment,
      ExposedPorts: config.exposedPorts || {},
      HostConfig: config.hostConfig || {
        PublishAllPorts: true,
      },
    });

    return container.id;
  } catch (error) {
    console.error("Error creating container:", error);
    throw new Error(`Failed to create container: ${error}`);
  }
}

/**
 * Start a container
 */
export async function startContainer(containerId: string): Promise<void> {
  try {
    const container = docker.getContainer(containerId);
    await container.start();
  } catch (error) {
    console.error("Error starting container:", error);
    throw new Error(`Failed to start container: ${error}`);
  }
}

/**
 * Stop a container
 */
export async function stopContainer(containerId: string): Promise<void> {
  try {
    const container = docker.getContainer(containerId);
    await container.stop();
  } catch (error) {
    console.error("Error stopping container:", error);
    throw new Error(`Failed to stop container: ${error}`);
  }
}

/**
 * Remove a container
 */
export async function removeContainer(containerId: string): Promise<void> {
  try {
    const container = docker.getContainer(containerId);
    
    // Stop the container first if it's running
    try {
      const info = await container.inspect();
      if (info.State.Running) {
        await container.stop();
      }
    } catch (e) {
      // Container might already be stopped
    }
    
    await container.remove();
  } catch (error) {
    console.error("Error removing container:", error);
    throw new Error(`Failed to remove container: ${error}`);
  }
}

/**
 * Get container logs
 */
export async function getContainerLogs(
  containerId: string,
  tail: number = 100
): Promise<string> {
  try {
    const container = docker.getContainer(containerId);
    const logs = await container.logs({
      stdout: true,
      stderr: true,
      tail,
      timestamps: true,
    });

    return logs.toString("utf-8");
  } catch (error) {
    console.error("Error fetching container logs:", error);
    throw new Error(`Failed to fetch container logs: ${error}`);
  }
}

/**
 * Get container status
 */
export async function getContainerStatus(
  containerId: string
): Promise<string> {
  try {
    const container = docker.getContainer(containerId);
    const info = await container.inspect();
    
    if (info.State.Running) {
      return "running";
    } else if (info.State.Paused) {
      return "paused";
    } else if (info.State.Restarting) {
      return "restarting";
    } else if (info.State.Dead) {
      return "dead";
    } else {
      return "stopped";
    }
  } catch (error) {
    console.error("Error getting container status:", error);
    return "error";
  }
}

/**
 * List all containers (including stopped ones)
 */
export async function listContainers(): Promise<Dockerode.ContainerInfo[]> {
  try {
    return await docker.listContainers({ all: true });
  } catch (error) {
    console.error("Error listing containers:", error);
    throw new Error(`Failed to list containers: ${error}`);
  }
}

/**
 * Get container details
 */
export async function getContainerDetails(containerId: string) {
  try {
    const container = docker.getContainer(containerId);
    return await container.inspect();
  } catch (error) {
    console.error("Error getting container details:", error);
    throw new Error(`Failed to get container details: ${error}`);
  }
}
