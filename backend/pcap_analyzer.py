import uuid
from scapy.all import rdpcap, IP, TCP, UDP, ICMP
import collections

def analyze_pcap_file(filepath: str):
    try:
        packets = rdpcap(filepath)
    except Exception as e:
        raise ValueError(f"Failed to read PCAP: {str(e)}")

    total_packets = len(packets)
    ips = set()
    protocols = set()
    anomalies_list = []
    
    # Just basic protocol counts mapping for anomalies
    proto_map = {1: 'ICMP', 6: 'TCP', 17: 'UDP'}
    
    for pkt in packets:
        if IP in pkt:
            ips.add(pkt[IP].src)
            ips.add(pkt[IP].dst)
            proto_name = proto_map.get(pkt[IP].proto, str(pkt[IP].proto))
            protocols.add(proto_name)
            
            # Very basic dummy "anomaly" detection for demonstration - e.g. large pings, weird ports
            risk = 0
            if TCP in pkt and (pkt[TCP].dport in [4444, 1337, 31337]):
                risk = 0.9
            elif UDP in pkt and pkt[UDP].dport == 53 and len(pkt) > 500:
                risk = 0.7
            elif ICMP in pkt and len(pkt) > 1000:
                risk = 0.85
                
            if risk > 0.5:
                # Add to anomalies list if it's high enough and we haven't flooded the list
                if len(anomalies_list) < 50:
                    anomalies_list.append({
                        "src": pkt[IP].src,
                        "dst": pkt[IP].dst,
                        "proto": proto_name,
                        "len": len(pkt),
                        "risk": risk
                    })
                    
    # Sort anomalies by risk descending
    anomalies_list.sort(key=lambda x: x['risk'], reverse=True)
                    
    return {
        "total_packets": total_packets,
        "unique_ips": len(ips),
        "protocols": list(protocols),
        "anomalies_detected": len(anomalies_list),
        "anomalies_list": anomalies_list[:10] # Top 10
    }
