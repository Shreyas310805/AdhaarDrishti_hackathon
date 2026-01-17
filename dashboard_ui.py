import streamlit as st
import plotly.express as px

def render_dashboard(df_enrol, df_demo, df_bio):
    st.subheader("📈 Global Metrics")
    col1, col2, col3 = st.columns(3)
    
    # Calculate Totals
    total_enrol = df_enrol[['age_0_5', 'age_5_17', 'age_18_greater']].sum().sum()
    total_demo = df_demo[['demo_age_5_17', 'demo_age_17_']].sum().sum()
    total_bio = df_bio[['bio_age_5_17', 'bio_age_17_']].sum().sum()
    
    col1.metric("Total Enrolments", f"{total_enrol:,}")
    col2.metric("Demographic Updates", f"{total_demo:,}")
    col3.metric("Biometric Updates", f"{total_bio:,}")
    
    c1, c2 = st.columns(2)
    with c1:
        st.markdown("### Enrolment by Age")
        age_sums = df_enrol[['age_0_5', 'age_5_17', 'age_18_greater']].sum().reset_index()
        age_sums.columns = ['Age Group', 'Count']
        # Professional color scheme
        fig = px.pie(age_sums, values='Count', names='Age Group', hole=0.4, color_discrete_sequence=px.colors.sequential.RdBu)
        st.plotly_chart(fig, use_container_width=True)

    with c2:
        st.markdown("### Activity Timeline")
        daily = df_enrol.groupby('date')[['age_0_5', 'age_5_17']].sum().sum(axis=1)
        st.line_chart(daily)