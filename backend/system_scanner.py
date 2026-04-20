import psutil
import socket
import datetime
import subprocess

def scan_system():
    results = {
        "scanned_at": datetime.datetime.now().isoformat(),
        "cpu_usage": psutil.cpu_percent(interval=1),
        "memory_usage": psutil.virtual_memory().percent,
        "open_connections": [],
        "open_ports": [],
        "firewall_status": [],
        "flagged_processes": [],
        "risk_score": 0
    }

    suspicious_process_names = {"nc", "ncat", "netcat", "wireshark", "tshark", "tcpdump", "ngrok", "bitcoin", "miner"}

    try:
        connections = psutil.net_connections(kind='inet')
        for conn in connections:
            if conn.status == "ESTABLISHED":
                if conn.raddr:
                    results["open_connections"].append({
                        "local_port": conn.laddr.port,
                        "remote_address": conn.raddr.ip,
                        "status": conn.status
                    })
            elif conn.status == "LISTEN":
                results["open_ports"].append({
                    "local_port": conn.laddr.port,
                    "protocol": "TCP" if conn.type == socket.SOCK_STREAM else "UDP"
                })
    except (psutil.AccessDenied, PermissionError):
        pass

    try:
        for proc in psutil.process_iter(['pid', 'name', 'memory_percent']):
            name = proc.info['name']
            if name:
                name_lower = name.lower()
                is_suspicious = any(susp_name in name_lower for susp_name in suspicious_process_names)
                if is_suspicious or (proc.info['memory_percent'] and proc.info['memory_percent'] > 20):
                    results["flagged_processes"].append({
                        "pid": proc.info['pid'],
                        "name": name,
                        "memory_percent": proc.info['memory_percent'] or 0
                    })
                    results["risk_score"] += 15
    except (psutil.NoSuchProcess, psutil.AccessDenied, psutil.ZombieProcess):
        pass

    try:
        # Check Windows Firewall Status
        output = subprocess.check_output(
            ["powershell", "-NoProfile", "Get-NetFirewallProfile | Select-Object Name, Enabled | ConvertTo-Json"],
            text=True, creationflags=subprocess.CREATE_NO_WINDOW
        )
        import json
        profiles = json.loads(output)
        for profile in profiles:
            results["firewall_status"].append({
                "profile": profile.get("Name", "Unknown"),
                "enabled": (profile.get("Enabled") == 1 or str(profile.get("Enabled")).lower() == "true")
            })
    except Exception as e:
        results["firewall_status"].append({"error": "Needs Administrator privileges or PowerShell not available."})

    results["risk_score"] = min(results["risk_score"], 100)
    return results
