import { useState, useEffect } from 'react';

function getStorageValue(key, defaultValue) {
	// getting stored value
	// сховище вимкнене або запис зіпсований — беремо типове значення, сайт має відкритися
	try { return JSON.parse(localStorage.getItem(key)) || defaultValue; } catch { return defaultValue; }
}

export const useLocalStorage = (key, defaultValue) => {
	const [value, setValue] = useState(() => {
		return getStorageValue(key, defaultValue);
	});

	useEffect(() => {
		// storing input name
		try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* сховище недоступне */ }
	}, [key, value]);

	return [value, setValue];
};
