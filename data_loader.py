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
