'use strict';
;(function(){
 termCases(['Manifold','Not a manifold'],[
 ['A circle.',0,'Near each point it looks like a piece of a line. Its dimension is 1.'],
 ['A figure eight drawn on paper.',1,'At the crossing four branches meet. No line looks like this.'],
 ['The surface of a doughnut.',0,'Close up it looks like a plane. Its dimension is 2.'],
 ['Two cones that touch at their tips.',1,'At the tip the surface does not look like one plane, however far you zoom in.'],
 ['All directions in which an arrow in space can point.',0,'Each direction is a point on a sphere.']])
})()
