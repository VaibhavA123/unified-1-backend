import axios from "axios";
import User from "../config.js";

const getCoordinates = async (city, country) => {
    const apiKey = process.env.OPEN_CAGE_API_KEY;
    const query = `${city}, ${country}`;
    const url = `https://api.opencagedata.com/geocode/v1/json?q=${encodeURIComponent(query)}&key=${apiKey}`;

    try {
        const response = await axios.get(url);
        const data = response.data;

        if (!data.results || data.results.length === 0) {
            console.log('No coordinates found for this location.');
            return null;
        }

        const { lat, lng } = data.results[0].geometry;
        return { lat, lon: lng };
    } catch (error) {
        console.error('Geocoding error:', error.message);
        return null;
    }
};



export const getWeather = async (req, res) => {
    const { city, country } = req.body;

    if (!city || !country) {
        return res.status(400).json({ error: "City and Country are required" });
    }

    try {
        const coordinates = await getCoordinates(city, country);
        if (!coordinates) {
            return res.status(400).json({ error: "Geocoding failed." });
        }

        const weatherApiKey = process.env.OPEN_WEATHER_API_KEY;

        const [forecastRes, todayRes] = await Promise.all([
            axios.get(`https://api.openweathermap.org/data/2.5/forecast?lat=${coordinates.lat}&lon=${coordinates.lon}&appid=${weatherApiKey}`),
            axios.get(`https://api.openweathermap.org/data/2.5/weather?lat=${coordinates.lat}&lon=${coordinates.lon}&appid=${weatherApiKey}`)
        ]);


        res.status(200).json({
            "5-day forecast": forecastRes.data,
            "today forecast": todayRes.data,
        });

    } catch (error) {
        console.error("Weather API call failed:", error.message);
        res.status(500).json({ error: "Weather API call failed." });
    }
}


export const authAdd = async (req,res) => {
    const data = req.body;
    await User.add(data);
    res.send({message : "User Added!"});
}

export const authGet = async (req,res) => {
    const response = await User.get();
    const users = response.docs.map(user => ({
            id: user.id,
            ...user.data()
    }));

    res.send(users);
}

export const authUpdate = async (req,res) => {
    const id = req.body.id;
    delete req.body.id;
    const data = req.body;
    await User.doc(id).update(data);
    res.send({message : "User Updated!"});
}

export const authDelete = async (req,res) => {
    const id = req.body.id;
    await User.doc(id).delete();
    res.send({message : "User Deleted!"});
}