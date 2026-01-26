"""
Simple HTTP server to serve frontend files
This avoids CORS issues when calling the backend API
"""

import http.server
import socketserver
import os

# Change to frontend directory
os.chdir('frontend')

PORT = 3000

class MyHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # Add CORS headers
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        super().end_headers()

Handler = MyHTTPRequestHandler

print(f"""
========================================
🌱 AGRITECH Frontend Server
========================================
Server running at: http://localhost:{PORT}
Press Ctrl+C to stop

Pages:
- Home: http://localhost:{PORT}/index.html
- Disease Detection: http://localhost:{PORT}/disease-detection.html
- Disease Risk: http://localhost:{PORT}/disease-risk.html
- Pest Risk: http://localhost:{PORT}/pest-risk.html
- Fertilizer: http://localhost:{PORT}/fertilizer.html

Make sure backend is running on http://127.0.0.1:8000
========================================
""")

with socketserver.TCPServer(("", PORT), Handler) as httpd:
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n\n✅ Server stopped")
        httpd.shutdown()
