import streamlit as st
import folium
from streamlit_folium import st_folium
import random


def render_map():
    st.subheader("📍 Nearby Aadhaar Centers & Live Crowd Status")

    # 1. User Location Input
    user_city = st.selectbox("Select your City/District:", ["Sehore", "Bhopal", "Indore", "Vidisha"])

    # 2. Coordinates for each city
    city_coords = {
        "Sehore": [23.2030, 77.0844],
        "Bhopal": [23.2599, 77.4126],
        "Indore": [22.7196, 75.8577],
        "Vidisha": [23.5251, 77.8081]
    }

    # 3. REALISTIC Addresses mapped to each city
    real_addresses = {
        "Sehore": [
            "District Collectorate, Room 12, Sehore",
            "Main Post Office, Englishpura, Sehore",
            "BSNL Office, Near Bus Stand, Sehore",
            "Nagar Palika Complex, Main Market, Sehore",
            "MP Online Center, Mandi Road, Sehore"
        ],
        "Bhopal": [
            "UIDAI Regional Office, MP Nagar Zone 1",
            "Head Post Office, T.T. Nagar, Bhopal",
            "CSC Center, 10 No. Market, Arera Colony",
            "Bank of India Aadhaar Desk, Govindpura",
            "Aadhaar Seva Kendra, DB City Mall, Bhopal"
        ],
        "Indore": [
            "Aadhaar Seva Kendra, Vijay Nagar Square",
            "Collector Office, Moti Tabela, Indore",
            "Main Post Office, GPO, Indore",
            "Indore Municipal Corp, Rajwada",
            "CSC Center, Bhawar Kuan Main Road"
        ],
        "Vidisha": [
            "Tehsil Office, Civil Lines, Vidisha",
            "Head Post Office, Ahmedpur Road",
            "Jan Seva Kendra, Neemtal, Vidisha",
            "SBI Main Branch, Hospital Road",
            "Nagar Nigam Office, Station Road"
        ]
    }

    # --- LOGIC: Only generate random data if the city changes ---
    if "map_data" not in st.session_state:
        st.session_state.map_data = {}

    if "current_city" not in st.session_state:
        st.session_state.current_city = None

    # Check if city changed
    if st.session_state.current_city != user_city:
        st.session_state.current_city = user_city

        # Generate NEW markers for the specific city
        new_markers = []
        if user_city in city_coords:
            center_locs = city_coords[user_city]
            city_address_list = real_addresses.get(user_city, [])  # Get specific list

            status_options = ["Low (Wait: < 5 mins)", "Medium (Wait: 15 mins)", "High (Wait: 45+ mins)"]
            colors = ["green", "orange", "red"]

            # Create 5 markers using the 5 real addresses
            for i in range(5):
                # Randomize location slightly around the city center
                lat = center_locs[0] + random.uniform(-0.03, 0.03)
                lon = center_locs[1] + random.uniform(-0.03, 0.03)
                status_idx = random.randint(0, 2)

                # Pick the address in order (0 to 4) so we use all real ones
                if i < len(city_address_list):
                    addr = city_address_list[i]
                else:
                    addr = "Authorized Enrolment Center"  # Fallback

                new_markers.append({
                    "lat": lat,
                    "lon": lon,
                    "address": addr,
                    "status_text": status_options[status_idx],
                    "icon_color": colors[status_idx]
                })
        st.session_state.map_data = new_markers

    # 4. Render Map using the SAVED data
    if user_city in city_coords:
        center_locs = city_coords[user_city]
        m = folium.Map(location=center_locs, zoom_start=13)

        st.markdown(f"Found **5 Active Centers** in **{user_city}**. Checking queue status...")

        # Loop through the SAVED markers
        for i, marker in enumerate(st.session_state.map_data):
            # Professional HTML Popup
            popup_html = f"""
            <div style="font-family: sans-serif; width: 180px;">
                <h5 style="margin: 0; color: #004B87;">Center #{i + 1}</h5>
                <p style="font-size: 12px; margin: 5px 0;"><b>{marker['address']}</b></p>
                <hr style="margin: 5px 0; border: 0; border-top: 1px solid #ccc;">
                <p style="font-size: 12px; margin: 0;"><b>Status:</b> <span style="color: {marker['icon_color']}">{marker['status_text']}</span></p>
            </div>
            """

            folium.Marker(
                [marker["lat"], marker["lon"]],
                popup=folium.Popup(popup_html, max_width=250),
                tooltip=f"{marker['address']}",
                icon=folium.Icon(color=marker["icon_color"], icon="info-sign")
            ).add_to(m)

        st_folium(m, width=800, height=500)

        # 5. Legend
        c1, c2, c3 = st.columns(3)
        c1.success("🟢 Low Traffic")
        c2.warning("🟠 Medium Traffic")
        c3.error("🔴 High Traffic")