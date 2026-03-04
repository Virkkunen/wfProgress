import Poco from "commodetto/Poco";
import parseBMF from "commodetto/parseBMF";
import parseRLE from "commodetto/parseRLE";
import Battery from "embedded:sensor/Battery";

const render = new Poco(screen);

const getFont = (name, size) => {
	const font = parseBMF(new Resource(`${name}-${size}.fnt`));
	font.bitmap = parseRLE(new Resource(`${name}-${size}-alpha.bm4`))
	return font;
}

// Date & Time
const dateFont = getFont("FiraSans-Medium", 16);
const DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

const hourFont = getFont("FiraSans-Bold", 56);
const hourHeight = hourFont.height;
const hourY = ((render.height - hourHeight) / 2) + hourHeight / 2;

const minuteFont = getFont("FiraSans-Regular", 56);
const minuteHeight = minuteFont.height;
const minuteY = ((render.height - minuteHeight) / 2) + minuteHeight / 2;

// Colours
const black = render.makeColor(0, 0, 0);
const white = render.makeColor(255, 255, 255);

// Battery
let battPercent = 100;
const battery = new Battery({
	onSample() {
		battPercent = this.sample().percent;
		drawScreen();
	}
});
battPercent = battery.sample().percent;

// Draw
let lastDate = new Date();

const drawScreen = (event) => {
	const now = event?.date ?? lastDate;
	lastDate = now;

	render.begin();
	render.fillRectangle(black, 0, 0, render.width, render.height);
	render.fillRectangle(white, 0, render.height / 2, render.width, 1);
	render.fillRectangle(white, render.width / 2, 0, 1, render.height);

	const hours = String(now.getHours()).padStart(2, '0');
	const minutes = String(now.getMinutes()).padStart(2, '0');
	const gap = 4;
	let width = render.getTextWidth(hours, hourFont);
	render.drawText(hours, hourFont, white, (render.width / 2) - width - gap, hourY);
	render.drawText(minutes, minuteFont, white, (render.width / 2) + gap, minuteY);

	const dayName = DAYS[now.getDay()];
	const monthName = MONTHS[now.getMonth()];
	const dateStr = `${dayName} ${String(now.getDate()).padStart(2, "0")} ${monthName}`;
	width = render.getTextWidth(dateStr, dateFont);
	render.drawText(dateStr, dateFont, white, (render.width - width) / 2, (render.height / 2) + 60);

	const battStr = `${battPercent}%`;
	width = render.getTextWidth(battStr, dateFont);
	render.drawText(battStr, dateFont, white, (render.width - width) / 2, (render.height / 2) + 80);

	render.end();
}

watch.addEventListener('minutechange', drawScreen);
