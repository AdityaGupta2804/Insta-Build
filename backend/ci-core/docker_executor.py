import subprocess

BUILD_TIMEOUT = 600  # 10 minutes

def run_in_docker(command, code_path, logs_path, image="node:18"):
    docker_cmd = [
        "docker", "run",
        "--rm",
        "-v", f"{code_path}:/app",
        "-w", "/app",
        image,
        "bash", "-c", command
    ]

    with open(logs_path, "a") as log_file:
        try:
            process = subprocess.Popen(docker_cmd, stdout=log_file, stderr=log_file)
            process.wait(timeout=BUILD_TIMEOUT)
            return process.returncode == 0
        except subprocess.TimeoutExpired:
            process.kill()
            log_file.write(f"\n[ERROR] Build step timed out after {BUILD_TIMEOUT}s\n")
            return False
        except Exception as e:
            log_file.write(f"\n[ERROR] Docker execution failed: {str(e)}\n")
            return False
