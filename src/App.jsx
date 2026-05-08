import React, { useEffect } from 'react';
import { useStore } from './store/useStore';
import { Layout } from './components/Layout';
import { ISSModule } from './components/iss/ISSModule';
import { ChartsModule } from './components/charts/ChartsModule';
import { NewsModule } from './components/news/NewsModule';
import { ChatbotModule } from './components/chatbot/ChatbotModule';
import { fetchISSPosition, fetchAstronauts, fetchLocationName, fetchNews } from './api';
import { calculateSpeed } from './utils/haversine';
import toast from 'react-hot-toast';

function App() {
  const { 
    addISSPosition, 
    addISSSpeed, 
    setAstronauts, 
    setCurrentLocationName,
    setNewsArticles,
    issPositions,
    newsArticles,
    newsLastFetched
  } = useStore();

  useEffect(() => {
    let lastPos = null;
    let lastTime = null;

    const updateISS = async () => {
      try {
        const pos = await fetchISSPosition();
        addISSPosition(pos);

        // Fetch location name
        const locationName = await fetchLocationName(pos.lat, pos.lon);
        setCurrentLocationName(locationName);

        // Calculate speed
        if (lastPos && lastTime) {
          const timeDiff = pos.timestamp - lastTime;
          const speed = calculateSpeed(lastPos.lat, lastPos.lon, pos.lat, pos.lon, timeDiff);
          addISSSpeed({ speed, timestamp: pos.timestamp });
        }

        lastPos = pos;
        lastTime = pos.timestamp;
      } catch (error) {
        console.error("Failed to update ISS:", error);
      }
    };

    // Initial fetch
    updateISS();

    // Set interval for every 15 seconds
    const interval = setInterval(updateISS, 15000);
    return () => clearInterval(interval);
  }, [addISSPosition, addISSSpeed, setCurrentLocationName]);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const astros = await fetchAstronauts();
        setAstronauts(astros);
      } catch (e) {
        toast.error("Failed to load astronauts");
      }

      // Check if news needs fetching (older than 15 mins or empty)
      const fifteenMins = 15 * 60 * 1000;
      if (newsArticles.length === 0 || !newsLastFetched || (Date.now() - newsLastFetched) > fifteenMins) {
        try {
          const news = await fetchNews('space');
          setNewsArticles(news);
        } catch (e) {
          toast.error("Failed to load news");
        }
      }
    };

    fetchInitialData();
  }, [setAstronauts, setNewsArticles, newsArticles.length, newsLastFetched]);

  return (
    <Layout>
      <ISSModule />
      <ChartsModule />
      <NewsModule />
      <ChatbotModule />
    </Layout>
  );
}

export default App;
