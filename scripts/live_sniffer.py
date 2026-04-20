"""
Simple Live Packet Sniffer
Run this to see raw packets in real-time in the terminal.
"""
import logging
import sys
import time

# Suppress Scapy warning messages
logging.getLogger("scapy.runtime").setLevel(logging.ERROR)

try:
    from scapy.all import sniff, IP, TCP, UDP, ICMP
except ImportError:
    print("Error: Scapy not installed. Run 'pip install scapy'")
    sys.exit(1)

def packet_callback(packet):
    if IP in packet:
        src = packet[IP].src
        dst = packet[IP].dst
        proto = packet[IP].proto
        proto_name = "OTHER"
        details = ""

        if TCP in packet:
            proto_name = "TCP"
            details = f"Port: {packet[TCP].sport} -> {packet[TCP].dport} | Flags: {packet[TCP].flags}"
        elif UDP in packet:
            proto_name = "UDP"
            details = f"Port: {packet[UDP].sport} -> {packet[UDP].dport}"
        elif ICMP in packet:
            proto_name = "ICMP"
        
        # Color output if supported (simple ASCI)
        print(f"[{time.strftime('%H:%M:%S')}] {proto_name: <5} {src: <15} -> {dst: <15} | {details}")

if __name__ == "__main__":
    print("-" * 60)
    print(" RAW NETWORK SNIFFER — LIVE TRAFFIC VIEW")
    print("-" * 60)
    print("Waiting for packets... (Ctrl+C to stop)")
    
    try:
        sniff(filter="ip", prn=packet_callback, store=0)
    except KeyboardInterrupt:
        print("\nStopped.")
    except Exception as e:
        print(f"\nError: {e}")
        print("Try running this terminal as Administrator.")
