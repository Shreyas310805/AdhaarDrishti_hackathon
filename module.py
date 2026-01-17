import streamlit as st
import folium
from streamlit_folium import st_folium
import random


def render_map():
    st.subheader("📍 Nearby Aadhaar Centers & Live Crowd Status")

    user_city = st.selectbox("Select your City/District:", ["Sehore", "Bhopal", "Indore", "Vidisha"])

    city_coords = {
        "Sehore": [23.2030, 77.0844],
        "Bhopal": [23.2599, 77.4126],
        "Indore": [22.7196, 75.8577],
        "Vidisha": [23.5251, 77.8081]
    }

    fake_addresses = [
        "Near Main Bus Stand, Sector 2", "Opposite City Hospital, Main Road",
        "Railway Station Road, Near ATM", "Panchayat Bhawan, Civil Lines",
        "Govt. School Complex, Block A", "Main Market, Shop No. 12"
    ]

    # Initialize Session State logic for the map
    if "map_data" not in st.session_state:
        st.session_state.map_data = {}
    if "current_city" not in st.session_state:
        st.session_state.current_city = None

    data_needs_refresh = (st.session_state.current_city != user_city)

    # Refresh data if city changes
    if data_needs_refresh:
        st.session_state.current_city = user_city
        new_markers = []
        if user_city in city_coords:
            center_locs = city_coords[user_city]
            status_options = ["Low (Wait: < 5 mins)", "Medium (Wait: 15 mins)", "High (Wait: 45+ mins)"]
            colors = ["green", "orange", "red"]

            for i in range(5):
                lat = center_locs[0] + random.uniform(-0.03, 0.03)
                lon = center_locs[1] + random.uniform(-0.03, 0.03)
                status_idx = random.randint(0, 2)
                addr = random.choice(fake_addresses)

                new_markers.append({
                    "lat": lat, "lon": lon, "address": addr,
                    "status_text": status_options[status_idx], "icon_color": colors[status_idx]
                })
        st.session_state.map_data = new_markers

    # Render Map
    if user_city in city_coords:
        center_locs = city_coords[user_city]
        m = folium.Map(location=center_locs, zoom_start=13)

        st.markdown(f"Found **5 Active Centers** in **{user_city}**. Checking queue status...")

        for i, marker in enumerate(st.session_state.map_data):
            popup_html = f"""<div style="width:150px"><b>Center #{i + 1}</b><br><small>{marker['address']}</small><br><hr style="margin:5px 0"><b>Status:</b> {marker['status_text']}</div>"""

            folium.Marker(
                [marker["lat"], marker["lon"]],
                popup=folium.Popup(popup_html, max_width=200),
                tooltip=f"{marker['address']}",
                icon=folium.Icon(color=marker["icon_color"], icon="info-sign")
            ).add_to(m)

        st_folium(m, width=800, height=500)

        c1, c2, c3 = st.columns(3)
        c1.success("🟢 Low Traffic")
        c2.warning("🟠 Medium Traffic")
        c3.error("🔴 High Traffic")
