console.log("script loaded");
d3.csv("data/Sleep_health_and_lifestyle_dataset.csv")
    .then(function(data) {

        data.forEach(d => {
        d["Quality of Sleep"] = +d["Quality of Sleep"];
        d["Stress Level"] = +d["Stress Level"];
    });

    const occupationStats = d3.rollups(
    data,
    v => ({
        avgSleep: d3.mean(v, d => d["Quality of Sleep"]),
        avgStress: d3.mean(v, d => d["Stress Level"])
    }),
    d => d["Occupation"]
);

const chartData = occupationStats.map(d => ({
    occupation: d[0],
    avgSleep: d[1].avgSleep,
    avgStress: d[1].avgStress
}));
const color = d3.scaleSequential()
    .domain([
        d3.min(chartData, d => d.avgStress),
        d3.max(chartData, d => d.avgStress)
    ])
    .interpolator(d3.interpolateReds);

const width = 900;
const height = 500;

const margin = {
    top: 40,
    right: 40,
    bottom: 150,
    left: 60
};

const svg = d3.select("#chart")
    .attr("width", width)
    .attr("height", height);

    const x = d3.scaleBand()
    .domain(chartData.map(d => d.occupation))
    .range([margin.left, width - margin.right])
    .padding(0.2);

    const y = d3.scaleLinear()
    .domain([0, 10])
    .range([height - margin.bottom, margin.top]);

    const bars = svg.selectAll("rect")
    .data(chartData)
    .join("rect")
    .attr("x", d => x(d.occupation))
    .attr("y", d => y(d.avgSleep))
    .attr("width", x.bandwidth())
    .attr("height",
        d => height - margin.bottom - y(d.avgSleep)
    )
    .attr("fill", d => color(d.avgStress))

.on("mouseover", function(event, d) {

    d3.select("#tooltip")
        .style("opacity", 1)
        .html(`
            <strong>${d.occupation}</strong><br>
            Avg Sleep: ${d.avgSleep.toFixed(2)}<br>
            Avg Stress: ${d.avgStress.toFixed(2)}
        `);

})
.on("mousemove", function(event){

    d3.select("#tooltip")
        .style("left", (event.pageX + 10) + "px")
        .style("top", (event.pageY + 10) + "px");

})
.on("mouseout", function(){

    d3.select("#tooltip")
        .style("opacity", 0);

});

    const xAxis = svg.append("g")
    .attr(
        "transform",
        `translate(0,${height - margin.bottom})`
    )
    .call(d3.axisBottom(x));

xAxis.selectAll("text")
    .attr("transform", "rotate(-45)")
    .style("text-anchor", "end");

    svg.append("g")
    .attr(
        "transform",
        `translate(${margin.left},0)`
    )
    .call(d3.axisLeft(y));

document.getElementById("sortBtn")
.addEventListener("click", function() {

    chartData.sort((a,b) => b.avgSleep - a.avgSleep);

    x.domain(chartData.map(d => d.occupation));

    bars
    .sort((a, b) => b.avgSleep - a.avgSleep)
    .transition()
    .duration(1000)
    .attr("x", d => x(d.occupation));

    xAxis.transition()
        .duration(1000)
        .call(d3.axisBottom(x));

    xAxis.selectAll("text")
        .attr("transform", "rotate(-45)")
        .style("text-anchor", "end");
});

        console.log(data);

    });

    