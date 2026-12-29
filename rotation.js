function fechaIso(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function getProximoDia(targetDay) {
    const now = new Date();
    const dia = now.getDay();
    const diff = ((targetDay - dia) + 7) % 7;
    return new Date(now.getFullYear(), now.getMonth(), now.getDate() + diff);
}

function estaPausado(schedule, date) {
    return (schedule.skipDates || []).includes(fechaIso(date));
}

function getProximoEvento(schedule) {
    let target = getProximoDia(schedule.targetDay);
    for (let i = 0; i < 52 && estaPausado(schedule, target); i++) {
        target = new Date(target.getFullYear(), target.getMonth(), target.getDate() + 7);
    }
    return target;
}

function partesIso(iso) {
    const [y, m, d] = String(iso).split('-').map(Number);
    return { y, m, d };
}

function indiceGrupo(schedule, targetDate) {
    const start = partesIso(schedule.rotationStartDate);
    const diffDays = (
        Date.UTC(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate()) -
        Date.UTC(start.y, start.m - 1, start.d)
    ) / (1000 * 60 * 60 * 24);
    const n = schedule.groups.length;
    const weeks = Math.floor(diffDays / 7);
    return ((weeks % n) + n) % n;
}

function getGrupoSemana(schedule) {
    return schedule.groups[indiceGrupo(schedule, getProximoEvento(schedule))];
}

function getGruposProximos(schedule, count = 4) {
    let d = getProximoDia(schedule.targetDay);
    const result = [];
    for (let i = 0; i < 52 && result.length < count; i++) {
        if (!estaPausado(schedule, d)) {
            result.push({ date: d, group: schedule.groups[indiceGrupo(schedule, d)] });
        }
        d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7);
    }
    return result;
}

function diasDelMes(y, m) {
    return new Date(y, m + 1, 0).getDate();
}

function getProximoMensual(day, now = new Date()) {
    const y = now.getFullYear();
    const m = now.getMonth();
    const hoy = new Date(y, m, now.getDate());
    let target = new Date(y, m, Math.min(day, diasDelMes(y, m)));
    if (target < hoy) {
        const nextM = m + 1;
        const nextY = y + Math.floor(nextM / 12);
        const mm = nextM % 12;
        target = new Date(nextY, mm, Math.min(day, diasDelMes(nextY, mm)));
    }
    return target;
}

function shiftIsoDate(iso, days) {
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(y, m - 1, d + days);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

function ajustarRotacion(schedule, semanas) {
    schedule.rotationStartDate = shiftIsoDate(schedule.rotationStartDate, semanas * 7);
    return schedule;
}

module.exports = { getGrupoSemana, getProximoDia, getProximoEvento, getGruposProximos, getProximoMensual, ajustarRotacion, estaPausado };
