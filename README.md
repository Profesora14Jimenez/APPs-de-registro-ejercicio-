# 🏃 Mi Registro de Ejercicio

App web sencilla para registrar tus minutos de ejercicio diario y verlos en un calendario.

## ¿Qué hace?

- 📝 **Registra** el tipo de ejercicio y los minutos que hiciste cada día.
- 📅 **Calendario** que muestra claramente los días activos, con colores según la intensidad.
- 🔥 **Calcula las calorías y los carbohidratos quemados** según el tipo de ejercicio y tu peso.
- 📊 **Resumen mensual** con días activos, minutos, calorías y carbohidratos totales.
- 💾 Tus datos se guardan en tu propio dispositivo (no se envían a ningún servidor).

## Colores

Diseñada con una paleta de **marrón, verde y crema** 🤎💚🌾.

## Cómo usarla

Abre el archivo `index.html` en cualquier navegador (móvil o computadora). No necesita instalación ni internet.

1. Escribe tu peso (para el cálculo de calorías).
2. Elige la fecha, el tipo de ejercicio y los minutos.
3. Pulsa **Guardar registro**.
4. Haz clic en cualquier día del calendario para ver el detalle.

## Cómo se calculan las calorías

Se usa el valor **MET** (equivalente metabólico) de cada ejercicio:

```
Calorías = MET × peso (kg) × tiempo (horas)
Carbohidratos (g) = (Calorías × % del ejercicio) ÷ 4
```

Son estimaciones aproximadas con fines informativos; pueden variar según cada persona.
