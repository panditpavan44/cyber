"""
CIPHER-FLOW ANALYTICS — Website Scanner
"""
import socket
import ssl
import dns.resolver
from datetime import datetime

def get_ip_from_hostname(hostname):
    try:
        return socket.gethostbyname(hostname)
    except socket.gaierror:
        return None

def check_ssl_certificate(hostname):
    try:
        context = ssl.create_default_context()
        with socket.create_connection((hostname, 443), timeout=5) as sock:
            with context.wrap_socket(sock, server_hostname=hostname) as ssock:
                cert = ssock.getpeercert()
                expiry_date = datetime.strptime(cert['notAfter'], '%b %d %H:%M:%S %Y %Z')
                days_left = (expiry_date - datetime.now()).days
                return {
                    "issuer": dict(x[0] for x in cert['issuer']),
                    "subject": dict(x[0] for x in cert['subject']),
                    "expires_in_days": days_left,
                    "valid": days_left > 0,
                }
    except Exception:
        return {"valid": False, "error": "Could not retrieve SSL certificate."}

def get_dns_records(hostname):
    records = {}
    for record_type in ['A', 'AAAA', 'MX', 'NS', 'TXT']:
        try:
            answers = dns.resolver.resolve(hostname, record_type)
            records[record_type] = [str(r) for r in answers]
        except Exception:
            records[record_type] = []
    return records

def scan_ports(ip, ports=[21, 22, 25, 80, 110, 143, 443, 465, 993, 995, 3306, 5432, 8080]):
    open_ports = []
    for port in ports:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            sock.settimeout(0.5)
            result = sock.connect_ex((ip, port))
            if result == 0:
                open_ports.append(port)
    return open_ports

def analyze_website(url: str):
    hostname = url.replace("https://", "").replace("http://", "").split("/")[0]
    ip = get_ip_from_hostname(hostname)

    if not ip:
        return {"error": "Could not resolve hostname."}

    ssl_info = check_ssl_certificate(hostname)
    dns_records = get_dns_records(hostname)
    open_ports = scan_ports(ip)

    # Basic risk scoring
    risk_score = 0
    reasons = []
    if not ssl_info.get("valid"):
        risk_score += 40
        reasons.append("SSL certificate is invalid or missing.")
    if 80 in open_ports and 443 not in open_ports:
        risk_score += 20
        reasons.append("HTTP is open but HTTPS is not, indicating unencrypted traffic.")
    if 21 in open_ports or 22 in open_ports:
        risk_score += 15
        reasons.append("Potentially sensitive ports (FTP/SSH) are open.")
    
    if risk_score > 70:
        classification = "Malicious"
    elif risk_score > 40:
        classification = "Suspicious"
    else:
        classification = "Safe"

    return {
        "hostname": hostname,
        "ip_address": ip,
        "ssl_certificate": ssl_info,
        "dns_records": dns_records,
        "open_ports": open_ports,
        "risk_score": risk_score,
        "risk_classification": classification,
        "risk_reasons": reasons,
        "scanned_at": datetime.utcnow().isoformat(),
    }
