import React from "react";


import { Card } from "primereact/card";


import { Chart } from "primereact/chart";


import {


  Chart as ChartJS,


  CategoryScale,


  LinearScale,


  BarElement,


  Tooltip,


  Legend,


} from "chart.js";


ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);


const CHART_LABELS = ["Completed", "Verification Pending", "Action Pending"];


const CHART_COLORS = ["#2ecc71", "#f39c12", "#e74c3c"];


const CHART_CONFIG = {


  BAR_THICKNESS: 30,


  FONT_FAMILY: "Segoe UI",


  VALUE_FONT_SIZE: 11,


  VALUE_FONT_WEIGHT: "600",


  VALUE_COLOR: "#ffffff",


  VALUE_PADDING: 8,


  Y_AXIS_WIDTH: 90,


  X_AXIS_MAX: 10,


  LEGEND_BOX_WIDTH: 14,


  LEGEND_PADDING: 16,


};


const formatYAxisLabel = (label) => {


  if (!label || !label.includes(" ")) return label;


  const [firstWord, ...rest] = label.split(" ");


  return [firstWord, rest.join(" ")];


};


const createValueLabelPlugin = () => ({


  id: "valueLabel",


  afterDatasetsDraw(chart) {


    const { ctx } = chart;


    ctx.save();


    ctx.font = `${CHART_CONFIG.VALUE_FONT_WEIGHT} ${CHART_CONFIG.VALUE_FONT_SIZE}px ${CHART_CONFIG.FONT_FAMILY}`;


    ctx.fillStyle = CHART_CONFIG.VALUE_COLOR;


    ctx.textAlign = "right";


    ctx.textBaseline = "middle";


    const datasetMeta = chart.getDatasetMeta(0);


    if (!datasetMeta?.data) {


      ctx.restore();


      return;


    }


    datasetMeta.data.forEach((bar, i) => {


      if (!chart.getDataVisibility(i)) return;


      if (typeof bar.x === "undefined" || typeof bar.y === "undefined") return;


      const value = chart.data.datasets?.[0]?.data?.[i];


      if (typeof value === "undefined") return;


      ctx.fillText(value, bar.x - CHART_CONFIG.VALUE_PADDING, bar.y);


    });


    ctx.restore();


  },


});


ChartJS.register(createValueLabelPlugin());


export default function HorizontalBarChart({


  title = "",


  docType = "",


  onClick,


  chartData = [],


  ChartBarName = [],


}) {


  const [hiddenBars, setHiddenBars] = React.useState(new Set());


  const toggleBarVisibility = (index) => {


    setHiddenBars((prev) => {


      const next = new Set(prev);


      if (next.has(index)) {


        next.delete(index);


      } else {


        next.add(index);


      }


      return next;


    });


  };


  const filterDataset = (dataset, hiddenBarsSet) => ({


    ...dataset,


    data: dataset.data.filter((_, i) => !hiddenBarsSet.has(i)),


    backgroundColor: dataset.backgroundColor.filter((_, i) => !hiddenBarsSet.has(i)),


  });


  const getChartData = React.useCallback(() => {


    const visibleIndices = CHART_LABELS


      .map((_, i) => i)


      .filter((i) => !hiddenBars.has(i));


    const safeChartData = Array.isArray(chartData) ? chartData : [];


    const safeChartBarName = Array.isArray(ChartBarName) ? ChartBarName : [];


    return {


      labels: CHART_LABELS.filter((_, i) => !hiddenBars.has(i)),


      datasets: [


        {


          label: "Candidates",


          data: safeChartData.filter((_, i) => !hiddenBars.has(i)),


          backgroundColor: CHART_COLORS.filter((_, i) => !hiddenBars.has(i)),


          borderRadius: 0,


          borderSkipped: false,


          barThickness: CHART_CONFIG.BAR_THICKNESS,


          borderWidth: 0,


          barName: safeChartBarName.filter((_, i) => !hiddenBars.has(i)),


        },


      ],


    };


  }, [chartData, ChartBarName, hiddenBars]);


  const data = getChartData();


  const generateLegendLabels = React.useCallback(


    (chart) => {


      return CHART_LABELS.map((text, i) => ({


        text,


        fillStyle: CHART_COLORS[i],


        strokeStyle: "transparent",


        lineWidth: 0,


        hidden: hiddenBars.has(i),


        index: i,


        datasetIndex: 0,


      }));


    },


    [hiddenBars]


  );


  const options = React.useMemo(


    () => ({


      indexAxis: "y",


      responsive: true,


      onClick: (event, _, chart) => {


        if (!chart?.data?.datasets?.[0]) return;


        const points = chart.getElementsAtEventForMode(event, "nearest", { intersect: true }, true);


        if (!points?.length) return;


        const index = points[0].index;


        const dataset = chart.data.datasets[0];


        const value = dataset.data?.[index];


        const barName = dataset.barName?.[index];


        onClick?.(barName, docType, value);


      },


      maintainAspectRatio: false,


      interaction: { mode: "none" },


      plugins: {


        tooltip: { enabled: false },


        legend: {


          position: "bottom",


          labels: {


            generateLabels: generateLegendLabels,


            boxWidth: CHART_CONFIG.LEGEND_BOX_WIDTH,


            padding: CHART_CONFIG.LEGEND_PADDING,


            borderWidth: 0,


          },


          onClick: (e, legendItem) => toggleBarVisibility(legendItem.index),


        },


      },


      scales: {


        x: {


          max: CHART_CONFIG.X_AXIS_MAX,


          ticks: {


            stepSize: 1,


            font: { size: CHART_CONFIG.VALUE_FONT_SIZE },


          },


          grid: {


            color: "#e0e0e0",


            drawBorder: false,


          },


        },


        y: {


          ticks: {


            autoSkip: false,


            font: { size: 12 },


            callback: (_, index) => {


              const label = data?.labels?.[index];


              return formatYAxisLabel(label);


            },


          },


          afterFit: (scale) => (scale.width = CHART_CONFIG.Y_AXIS_WIDTH),


          grid: { display: false },


        },


      },


    }),


    [data, generateLegendLabels, onClick, docType]


  );


  const hasData = data?.datasets?.[0]?.data?.some((value) => value > 0);


  return (


    <Card className="chart-card">


      <h6>{title}</h6>


      <div className="chart-wrapper">


        {hasData ? (


          <Chart type="bar" data={data} options={options} />


        ) : (


          <div style={{ textAlign: "center", padding: "20px", color: "#999" }}>


            No data available


          </div>


        )}


      </div>


    </Card>


  );


}

