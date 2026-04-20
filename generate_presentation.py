from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor

# Create presentation
prs = Presentation()

# Use standard 16:9 ratio
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)

# --- Colors ---
COLORS = {
    "bg": RGBColor(15, 23, 42),      # Dark navy
    "accent": RGBColor(56, 189, 248), # Sky blue
    "text": RGBColor(248, 250, 252),  # White-ish
    "red": RGBColor(239, 68, 68),     # Alert red
}

def set_dark_bg(slide):
    background = slide.background
    fill = background.fill
    fill.solid()
    fill.fore_color.rgb = COLORS["bg"]

def add_title_slide(prs, title_text, subtitle_text):
    title_slide_layout = prs.slide_layouts[0]
    slide = prs.slides.add_slide(title_slide_layout)
    set_dark_bg(slide)
    
    title = slide.shapes.title
    subtitle = slide.placeholders[1]
    
    title.text = title_text
    title.text_frame.paragraphs[0].font.color.rgb = COLORS["accent"]
    title.text_frame.paragraphs[0].font.name = "Arial"
    title.text_frame.paragraphs[0].font.bold = True
    title.text_frame.paragraphs[0].font.size = Pt(54)
    
    subtitle.text = subtitle_text
    subtitle.text_frame.paragraphs[0].font.color.rgb = COLORS["text"]
    subtitle.text_frame.paragraphs[0].font.name = "Arial"
    
    return slide

def add_content_slide(prs, title_text, bullet_points):
    bullet_slide_layout = prs.slide_layouts[1]
    slide = prs.slides.add_slide(bullet_slide_layout)
    set_dark_bg(slide)
    
    shapes = slide.shapes
    title_shape = shapes.title
    body_shape = shapes.placeholders[1]
    
    title_shape.text = title_text
    title_shape.text_frame.paragraphs[0].font.color.rgb = COLORS["accent"]
    title_shape.text_frame.paragraphs[0].font.bold = True
    
    tf = body_shape.text_frame
    tf.text = bullet_points[0]
    tf.paragraphs[0].font.color.rgb = COLORS["text"]
    
    for point in bullet_points[1:]:
        p = tf.add_paragraph()
        p.text = point
        p.font.color.rgb = COLORS["text"]
        p.level = 0
        
    return slide

# 1. Title Slide
add_title_slide(
    prs, 
    "CipherFlow Analytics", 
    "Real-Time Network Intrusion Detection System\nML-Powered Security Monitoring with Explainable AI"
)

# 2. Problem Statement
add_content_slide(
    prs,
    "The Challenge",
    [
        "Network attacks are becoming increasingly sophisticated.",
        "Traditional signature-based IDS struggle with zero-day attacks.",
        "Security teams suffer from alert fatigue due to high false-positive rates.",
        "Black-box ML models are hard to trust in production environments.",
        "Need for real-time visibility into network traffic flows."
    ]
)

# 3. Our Solution
add_content_slide(
    prs,
    "CipherFlow Analytics: The Solution",
    [
        "Real-Time ML Pipeline: Processes flows instantly to detect anomalies.",
        "Hybrid Engine: Combines Random Forest for known threats & Isolation Forest for unknowns.",
        "Explainable AI (XAI): Uses SHAP values to explain WHY a flow was flagged.",
        "Live Dashboard: React frontend for real-time monitoring via WebSockets.",
        "Actionable Insights: Clear metrics to help SOC analysts prioritize."
    ]
)

# 4. Architecture
add_content_slide(
    prs,
    "System Architecture",
    [
        "Packet Capture: PyShark/TShark captures live PCAP data.",
        "Backend: FastAPI (Python 3.9+) orchestrating the workflow.",
        "Machine Learning: Scikit-Learn pipelines stored as Joblib models.",
        "Database: MongoDB (7.0) for storing flows, alerts, and model metadata.",
        "Frontend: React (18.2) + Vite, styled with Tailwind CSS."
    ]
)

# 5. Hybrid Detection Strategy
add_content_slide(
    prs,
    "Hybrid Detection Strategy",
    [
        "Phase 1: Supervised Learning (Random Forest)",
        "- Trained on CICIDS2017 dataset.",
        "- Excellent at identifying known attack signatures (DDoS, Port Scans).",
        "Phase 2: Unsupervised Learning (Isolation Forest)",
        "- Analyzes flows that bypassed the Random Forest.",
        "- Identifies structural anomalies that could indicate zero-day zero-day exploits."
    ]
)

# 6. Real-Time Capabilities
add_content_slide(
    prs,
    "Live Monitoring & Alerts",
    [
        "Continuous Packet Capture: Extracts features like flow duration and packet lengths.",
        "WebSocket Integration: Pushes predictions directly to the UI without polling.",
        "Flow Visualizer: Graphically maps source and destination IP communications.",
        "Live Dashboard: Key metrics (Total Flows, Alerts, Threat Detection Rate) updated instantly."
    ]
)

# 7. Recent Enhancements
add_content_slide(
    prs,
    "Advanced Protocol Analysis & Filtering",
    [
        "Comprehensive Packet Capture: Enhanced support for multiple protocols.",
        "Covered Protocols: TCP, UDP, ICMP, and ARP monitoring.",
        "Encrypted Traffic Detection: Automatic TLS/HTTPS recognition.",
        "Interactive Filtering UI: Dedicated sidebar filters to drill down into specific traffic types.",
        "Custom Views: Real-time dynamic updates in visualizing specific protocol flows."
    ]
)

# 8. Conclusion & Future Work
add_content_slide(
    prs,
    "Future Work",
    [
        "Integration with automated response tools (e.g., firewall rule updates).",
        "Deployment via Docker/Kubernetes for cloud-native scaling.",
        "Expanded dataset training to cover recent CVEs.",
        "Thank You for your time!"
    ]
)

prs.save("CipherFlow_Presentation.pptx")
print("Presentation successfully generated: CipherFlow_Presentation.pptx")
