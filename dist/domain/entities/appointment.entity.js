"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppointmentStatus = exports.CountryISO = void 0;
// Value Objects
var CountryISO;
(function (CountryISO) {
    CountryISO["PE"] = "PE";
    CountryISO["CL"] = "CL";
})(CountryISO || (exports.CountryISO = CountryISO = {}));
var AppointmentStatus;
(function (AppointmentStatus) {
    AppointmentStatus["PENDING"] = "pending";
    AppointmentStatus["COMPLETED"] = "completed";
    AppointmentStatus["FAILED"] = "failed";
})(AppointmentStatus || (exports.AppointmentStatus = AppointmentStatus = {}));
