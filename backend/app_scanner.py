import subprocess
import datetime
import os
import psutil

def format_date(timestamp):
    try:
        return datetime.datetime.fromtimestamp(timestamp).strftime('%Y-%m-%d')
    except:
        return "Unknown"

def scan_installed_apps():
    apps = []
    
    # Simple check on common Program Files paths
    paths_to_check = [
        os.environ.get("ProgramFiles", "C:\\Program Files"),
        os.environ.get("ProgramFiles(x86)", "C:\\Program Files (x86)")
    ]

    potential_risks = ["torrent", "miner", "hack", "cracked", "cheat", "vpn", "proxy"]

    for base_path in paths_to_check:
        if os.path.exists(base_path):
            try:
                for entry in os.listdir(base_path):
                    full_path = os.path.join(base_path, entry)
                    if os.path.isdir(full_path):
                        # Basic info gathering
                        name_lower = entry.lower()
                        is_suspicious = any(risk in name_lower for risk in potential_risks)
                        
                        try:
                            stat_info = os.stat(full_path)
                            installed_date = format_date(stat_info.st_ctime)
                        except:
                            installed_date = "Unknown"

                        apps.append({
                            "name": entry,
                            "path": full_path,
                            "install_date": installed_date,
                            "suspicious": is_suspicious
                        })
            except PermissionError:
                continue

    # Sort apps to put suspicious ones at the top, then alphabetically
    apps.sort(key=lambda x: (not x["suspicious"], x["name"].lower()))
    
    return {
        "scanned_at": datetime.datetime.now().isoformat(),
        "total_apps_found": len(apps),
        "suspicious_count": sum(1 for a in apps if a["suspicious"]),
        "apps": apps
    }
