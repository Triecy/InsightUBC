"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Room = void 0;
class Room {
    fullname;
    shortname;
    number;
    name;
    address;
    lat;
    lon;
    seats;
    type;
    furniture;
    href;
    constructor(fullname, shortname, number, name, address, lat, lon, seats, type, furniture, href) {
        this.fullname = fullname;
        this.shortname = shortname;
        this.number = number;
        this.name = name;
        this.address = address;
        this.lat = lat;
        this.lon = lon;
        this.seats = seats;
        this.type = type;
        this.furniture = furniture;
        this.href = href;
    }
    getFullname() {
        return this.fullname;
    }
    getShortname() {
        return this.shortname;
    }
    getNumber() {
        return this.number;
    }
    getName() {
        return this.name;
    }
    getAddress() {
        return this.address;
    }
    getLat() {
        return this.lat;
    }
    getLon() {
        return this.lon;
    }
    getSeats() {
        return this.seats;
    }
    getType() {
        return this.type;
    }
    getFurniture() {
        return this.furniture;
    }
    getHref() {
        return this.href;
    }
    toJSON() {
        return {
            fullname: this.fullname,
            shortname: this.shortname,
            number: this.number,
            name: this.name,
            address: this.address,
            lat: this.lat,
            lon: this.lon,
            seats: this.seats,
            type: this.type,
            furniture: this.furniture,
            href: this.href,
        };
    }
}
exports.Room = Room;
//# sourceMappingURL=Room.js.map