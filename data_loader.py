import pandas as pd
import streamlit as st
@st.cache_data
def load_datasets():
    try:
        df_enrol = pd.read_csv('DataSet3.csv') 
        df_demo = pd.read_csv('DataSet1.csv') 
        df_bio = pd.read_csv('DataSet4.csv')  
        for df in [df_enrol, df_demo, df_bio]:
            df['date'] = pd.to_datetime(df['date'], format='%d-%m-%Y', errors='coerce')
        
        return df_enrol, df_demo, df_bio
    except FileNotFoundError:
        return None, None, None


def render_search_page(df_enrol):
    st.subheader("Search District or Pincode")
    query = st.text_input("Enter District/Pincode", "")
    if query:
        if query.isdigit():
            mask = df_enrol['pincode'].astype(str) == query
        else:
            mask = df_enrol['district'].str.contains(query, case=False, na=False)
        st.dataframe(df_enrol[mask])
