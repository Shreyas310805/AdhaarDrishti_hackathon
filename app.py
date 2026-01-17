import streamlit as st
import google.generativeai as genai

# --- IMPORT TEAM MODULES ---
import data_loader   # Vaibhav's Code
import dashboard_ui  # Riya's Code
import map_module    # Prakhar's Code

# --- CONFIGURATION ---
st.set_page_config(page_title="Aadhaar Drishti 2026", layout="wide")
st.title("📊 Aadhaar Drishti 2026: Societal Trends Dashboard")
st.markdown("Team ID: **UIDAI_7342**")

# --- AI SETUP ---
GOOGLE_API_KEY = "YOUR_REAL_API_KEY_HERE"
ai_available = False
try:
    if GOOGLE_API_KEY:
        genai.configure(api_key=GOOGLE_API_KEY)
        ai_available = True
except:
    pass

# --- LOAD DATA (Using Vaibhav's Module) ---
df_enrol, df_demo, df_bio = data_loader.load_datasets()

# --- SIDEBAR ---
if ai_available:
    nav_options = ["Overview Dashboard", "Search & Deep Dive", "🤖 AI Data Assistant", "📍 Live Center Locator"]
else:
    nav_options = ["Overview Dashboard", "Search & Deep Dive", "📍 Live Center Locator"]

page = st.sidebar.radio("Navigation", nav_options)

if df_enrol is not None:
    
    # 1. Riya's Page
    if page == "Overview Dashboard":
        dashboard_ui.render_dashboard(df_enrol, df_demo, df_bio)

    # 2. Vaibhav's Page
    elif page == "Search & Deep Dive":
        data_loader.render_search_page(df_enrol)

    # 3. Prakhar's Page
    elif page == "📍 Live Center Locator":
        map_module.render_map()

    # 4. Shreyas's Page (AI Logic)
    elif page == "🤖 AI Data Assistant" and ai_available:
        st.subheader("💬 Chat with your Data")
        
        # Context generator logic
        total_enrol = df_enrol[['age_0_5', 'age_5_17', 'age_18_greater']].sum().sum()
        context = f"Total Enrolments: {total_enrol}. Strong correlation (0.75) between updates."

        if "messages" not in st.session_state:
            st.session_state.messages = []
            try:
                st.session_state.model = genai.GenerativeModel('gemini-flash-latest')
                st.session_state.chat = st.session_state.model.start_chat(history=[
                    {"role": "user", "parts": context},
                    {"role": "model", "parts": "Understood."}
                ])
            except:
                st.error("AI Connection Error")

        for msg in st.session_state.messages:
            st.chat_message(msg["role"]).write(msg["content"])

        if prompt := st.chat_input("Ask something..."):
            st.chat_message("user").write(prompt)
            st.session_state.messages.append({"role": "user", "content": prompt})
            try:
                response = st.session_state.chat.send_message(prompt)
                st.chat_message("assistant").write(response.text)
                st.session_state.messages.append({"role": "assistant", "content": response.text})
            except Exception as e:
                st.error(f"AI Error: {e}")

else:
    st.error("Please ensure dataset CSV files are in the folder.")